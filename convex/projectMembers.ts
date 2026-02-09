import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { checkAccess, extractUserId } from "./lib/permissions";
import { createActivity } from "./lib/activity_helpers";
import { collectRecipientUserIds } from "./lib/notification_helpers";

/** 7-day invite expiration window in milliseconds. */
const INVITE_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000;

export const getByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "viewer");

    return await ctx.db
      .query("projectMembers")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.projectId))
      .collect();
  },
});

export const getByInviteToken = query({
  args: { inviteToken: v.string() },
  handler: async (ctx, args) => {
    // Token-based lookup is accessible without project-level auth
    // because the user needs to see the invite before accepting it.
    // The token itself acts as the authorization secret.
    const member = await ctx.db
      .query("projectMembers")
      .withIndex("by_inviteToken", (q) =>
        q.eq("inviteToken", args.inviteToken)
      )
      .first();

    if (!member) return null;

    const project = await ctx.db.get(member.projectId);

    return {
      ...member,
      projectName: project?.name ?? "Unknown Project",
      projectSlug: project?.slug ?? "",
    };
  },
});

export const invite = mutation({
  args: {
    projectId: v.id("projects"),
    email: v.string(),
    name: v.string(),
    role: v.union(v.literal("collaborator"), v.literal("viewer")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "owner");
    const normalizedEmail = args.email.toLowerCase().trim();

    // Check if the email already has an active (pending/accepted) membership
    const existing = await ctx.db
      .query("projectMembers")
      .withIndex("by_email", (q) => q.eq("email", normalizedEmail))
      .filter((q) =>
        q.and(
          q.eq(q.field("projectId"), args.projectId),
          q.or(
            q.eq(q.field("status"), "pending"),
            q.eq(q.field("status"), "accepted")
          )
        )
      )
      .first();

    if (existing) {
      throw new Error("User is already a member or has a pending invite");
    }

    // Delete any previously declined record so re-invite starts fresh
    const declined = await ctx.db
      .query("projectMembers")
      .withIndex("by_email", (q) => q.eq("email", normalizedEmail))
      .filter((q) =>
        q.and(
          q.eq(q.field("projectId"), args.projectId),
          q.eq(q.field("status"), "declined")
        )
      )
      .first();
    if (declined) {
      await ctx.db.delete(declined._id);
    }

    // Get project details for notification
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Project not found");

    // Get inviter's name and userId
    const inviterName = identity.name ?? "Someone";
    const userId = extractUserId(identity.subject);

    // Generate a unique invite token
    const inviteToken = crypto.randomUUID();
    const now = Date.now();

    const id = await ctx.db.insert("projectMembers", {
      projectId: args.projectId,
      email: normalizedEmail,
      name: args.name,
      role: args.role,
      invitedBy: userId,
      inviterName,
      inviteToken,
      invitedAt: now,
      expiresAt: now + INVITE_EXPIRATION_MS,
      status: "pending",
    });

    // Create notification for existing users only
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", normalizedEmail))
      .first();

    if (existingUser) {
      const roleLabel = args.role === "collaborator" ? "collaborator" : "viewer";

      await ctx.db.insert("notifications", {
        userId: String(existingUser._id),
        projectId: args.projectId,
        type: "invite",
        title: `You've been invited to join ${project.name}`,
        body: `${inviterName} invited you to collaborate on ${project.name} as a ${roleLabel}.`,
        linkType: "invite",
        linkId: inviteToken,
        isRead: false,
        createdAt: now,
      });
    }

    // Send invite email via Resend
    await ctx.scheduler.runAfter(0, internal.emails.sendInviteEmail, {
      toEmail: normalizedEmail,
      toName: args.name,
      inviterName,
      projectName: project.name,
      role: args.role,
      inviteToken,
    });

    // Log activity
    await createActivity(ctx, {
      projectId: args.projectId,
      action: "invited member",
      details: `${args.name} (${normalizedEmail}) as ${args.role}`,
    });

    return { id, inviteToken };
  },
});

export const acceptInvite = mutation({
  args: {
    inviteToken: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const member = await ctx.db
      .query("projectMembers")
      .withIndex("by_inviteToken", (q) =>
        q.eq("inviteToken", args.inviteToken)
      )
      .first();

    if (!member) throw new Error("Invalid invite token");
    if (member.status !== "pending") throw new Error("Invite already processed");

    // Check expiration
    if (member.expiresAt != null && Date.now() > member.expiresAt) {
      throw new Error("Invite has expired. Please ask the project owner for a new invite.");
    }

    // Verify the authenticated user's email matches the invite
    const userEmail = identity.email?.toLowerCase();
    if (!userEmail || userEmail !== member.email.toLowerCase()) {
      throw new Error("This invite was sent to a different email address");
    }

    const userId = extractUserId(identity.subject);
    const name = identity.name ?? member.name;

    await ctx.db.patch(member._id, {
      userId: userId,
      name,
      avatarUrl: identity.pictureUrl ?? undefined,
      status: "accepted",
      acceptedAt: Date.now(),
    });

    // Notify all existing project members that someone joined
    const project = await ctx.db.get(member.projectId);
    if (project) {
      const recipientIds = await collectRecipientUserIds(
        ctx,
        member.projectId,
        userId
      );
      const now = Date.now();
      for (const recipientUserId of recipientIds) {
        await ctx.db.insert("notifications", {
          userId: recipientUserId,
          projectId: member.projectId,
          type: "invite",
          title: `${name} joined ${project.name}`,
          body: `${name} accepted the invitation to join as a ${member.role}.`,
          linkType: "project",
          linkId: String(project._id),
          isRead: false,
          createdAt: now,
        });
      }
    }

    // Log activity
    await createActivity(ctx, {
      projectId: member.projectId,
      action: "accepted invite",
      details: `${name} joined as ${member.role}`,
    });

    return member._id;
  },
});

export const declineInvite = mutation({
  args: { inviteToken: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const member = await ctx.db
      .query("projectMembers")
      .withIndex("by_inviteToken", (q) =>
        q.eq("inviteToken", args.inviteToken)
      )
      .first();

    if (!member) throw new Error("Invalid invite token");
    if (member.status !== "pending") throw new Error("Invite already processed");

    // Verify the authenticated user's email matches the invite
    const userEmail = identity.email?.toLowerCase();
    if (!userEmail || userEmail !== member.email.toLowerCase()) {
      throw new Error("This invite was sent to a different email address");
    }

    await ctx.db.patch(member._id, { status: "declined" });

    // Log activity
    await createActivity(ctx, {
      projectId: member.projectId,
      action: "declined invite",
      details: `${member.email} declined the invitation`,
    });

    return member._id;
  },
});

export const removeMember = mutation({
  args: { memberId: v.id("projectMembers") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.memberId);
    if (!existing) throw new Error("Member not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "owner");

    // Clean up notifications for this member+project
    if (existing.userId) {
      const notifications = await ctx.db
        .query("notifications")
        .withIndex("by_userId", (q) => q.eq("userId", existing.userId!))
        .collect();
      for (const n of notifications) {
        if (String(n.projectId) === String(existing.projectId)) {
          await ctx.db.delete(n._id);
        }
      }
    }

    await ctx.db.delete(args.memberId);

    // Log activity
    await createActivity(ctx, {
      projectId: existing.projectId,
      action: "removed member",
      details: `${existing.name} (${existing.email})`,
    });

    return args.memberId;
  },
});

export const changeRole = mutation({
  args: {
    memberId: v.id("projectMembers"),
    role: v.union(v.literal("collaborator"), v.literal("viewer")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.memberId);
    if (!existing) throw new Error("Member not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "owner");

    const oldRole = existing.role;
    await ctx.db.patch(args.memberId, { role: args.role });

    // Log activity
    await createActivity(ctx, {
      projectId: existing.projectId,
      action: "changed member role",
      details: `${existing.name} from ${oldRole} to ${args.role}`,
    });

    return args.memberId;
  },
});
