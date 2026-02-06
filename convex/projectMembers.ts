import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { checkAccess, extractUserId } from "./lib/permissions";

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
    role: v.union(
      v.literal("owner"),
      v.literal("collaborator"),
      v.literal("viewer")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    await checkAccess(ctx, args.projectId, identity.subject, "owner");

    // Check if the email is already a member of this project
    const existing = await ctx.db
      .query("projectMembers")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .filter((q) => q.eq(q.field("projectId"), args.projectId))
      .first();

    if (existing) {
      throw new Error("User is already a member or has a pending invite");
    }

    // Get project details for notification
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Project not found");

    // Get inviter's name and userId
    const inviterName = identity.name ?? "Someone";
    const userId = extractUserId(identity.subject);

    // Generate a unique invite token
    const inviteToken = crypto.randomUUID();

    const id = await ctx.db.insert("projectMembers", {
      projectId: args.projectId,
      email: args.email,
      name: args.name,
      role: args.role,
      invitedBy: userId,
      inviterName,
      inviteToken,
      invitedAt: Date.now(),
      status: "pending",
    });

    // Create notification for existing users only
    // Look up user by email to see if they have an account
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingUser) {
      // User exists, create notification
      // Note: userId in notifications should be the user's subject (identity.subject)
      // The users table _id might be different, so we need to get the subject from authAccounts
      // For now, we'll use the user._id as string - if this doesn't match notifications format,
      // we may need to look up authAccounts to get the subject
      const roleLabel =
        args.role === "collaborator"
          ? "collaborator"
          : args.role === "viewer"
            ? "viewer"
            : "owner";
      
      // Try to find the authAccount to get the subject (identity.subject format)
      // Better Auth stores the subject in authAccounts, but the field name may vary
      const authAccount = await ctx.db
        .query("authAccounts")
        .filter((q) => q.eq(q.field("userId"), existingUser._id))
        .first();
      
      // Use subject from authAccount if available (may be stored as 'subject' or 'providerAccountId')
      // Otherwise fall back to user._id as string
      const userId = (authAccount as any)?.subject ?? (authAccount as any)?.providerAccountId ?? (existingUser._id as string);
      
      await ctx.db.insert("notifications", {
        userId: userId,
        projectId: args.projectId,
        type: "invite",
        title: `You've been invited to join ${project.name}`,
        body: `${inviterName} invited you to collaborate on ${project.name} as a ${roleLabel}.`,
        linkType: "invite",
        linkId: inviteToken,
        isRead: false,
        createdAt: Date.now(),
      });
    }

    // Send invite email via Resend
    await ctx.scheduler.runAfter(0, internal.emails.sendInviteEmail, {
      toEmail: args.email,
      toName: args.name,
      inviterName,
      projectName: project.name,
      role: args.role,
      inviteToken,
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

    const userId = extractUserId(identity.subject);
    await ctx.db.patch(member._id, {
      userId: userId,
      name: identity.name ?? member.name,
      avatarUrl: identity.pictureUrl ?? undefined,
      status: "accepted",
      acceptedAt: Date.now(),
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

    await ctx.db.patch(member._id, { status: "declined" });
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

    await ctx.db.delete(args.memberId);
    return args.memberId;
  },
});

export const changeRole = mutation({
  args: {
    memberId: v.id("projectMembers"),
    role: v.union(
      v.literal("owner"),
      v.literal("collaborator"),
      v.literal("viewer")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const existing = await ctx.db.get(args.memberId);
    if (!existing) throw new Error("Member not found");
    await checkAccess(ctx, existing.projectId, identity.subject, "owner");

    await ctx.db.patch(args.memberId, { role: args.role });
    return args.memberId;
  },
});
