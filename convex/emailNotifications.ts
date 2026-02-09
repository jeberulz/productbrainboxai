import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import {
  internalAction,
  internalMutation,
  internalQuery,
} from "./_generated/server";

/**
 * Internal mutation that collects project members and schedules
 * activity notification emails for each eligible recipient.
 *
 * Called from activity_helpers.ts after an activity is created.
 * This runs as a mutation (has DB access) so it can look up members
 * and email preferences, then schedules the Node action to send emails.
 */
export const notifyProjectMembersOfActivity = internalMutation({
  args: {
    projectId: v.id("projects"),
    actorUserId: v.string(),
    activity: v.object({
      action: v.string(),
      details: v.string(),
      userName: v.string(),
      createdAt: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) return;

    // Get all accepted project members
    const members = await ctx.db
      .query("projectMembers")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.projectId))
      .filter((q) => q.eq(q.field("status"), "accepted"))
      .collect();

    // Also include the project owner (may not be in projectMembers)
    // project.userId is stored as a string but is actually an Id<"users">
    const ownerUser = await ctx.db.get(
      project.userId as unknown as Id<"users">
    );

    // Build set of recipients: { email, name, userId }
    const recipients: { email: string; name: string; userId: string }[] = [];
    const seenEmails = new Set<string>();

    // Add project owner
    if (ownerUser?.email && project.userId !== args.actorUserId) {
      seenEmails.add(ownerUser.email);
      recipients.push({
        email: ownerUser.email,
        name: ownerUser.name ?? "Project Owner",
        userId: project.userId,
      });
    }

    // Add accepted members (skip the actor who triggered the activity)
    for (const member of members) {
      if (!member.email || seenEmails.has(member.email)) continue;
      if (member.userId === args.actorUserId) continue;

      seenEmails.add(member.email);
      recipients.push({
        email: member.email,
        name: member.name,
        userId: member.userId ?? "",
      });
    }

    // For each recipient, check preferences then schedule email
    for (const recipient of recipients) {
      // Check email preferences (skip if user opted out)
      if (recipient.userId) {
        // Check project-specific preference first
        const projectPref = await ctx.db
          .query("emailPreferences")
          .withIndex("by_userId_projectId", (q) =>
            q.eq("userId", recipient.userId).eq("projectId", args.projectId)
          )
          .first();

        if (projectPref && !projectPref.activityEmails) continue;

        // Check global preference if no project-specific one
        if (!projectPref) {
          const globalPref = await ctx.db
            .query("emailPreferences")
            .withIndex("by_userId_projectId", (q) =>
              q.eq("userId", recipient.userId).eq("projectId", undefined)
            )
            .first();

          if (globalPref && !globalPref.activityEmails) continue;
        }
      }

      // Schedule the email send action
      await ctx.scheduler.runAfter(0, internal.emails.sendActivityEmail, {
        toEmail: recipient.email,
        toName: recipient.name,
        projectName: project.name,
        projectSlug: project.slug,
        activities: [args.activity],
      });
    }
  },
});

// ── Weekly Digest ──────────────────────────────────────────────────

/**
 * Get all users who might receive a weekly digest.
 * Returns users that have an email address.
 */
export const getAllUsersForDigest = internalQuery({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    return users
      .filter((u) => u.email)
      .map((u) => ({
        id: String(u._id),
        email: u.email!,
        name: u.name ?? "there",
      }));
  },
});

/**
 * Check if a user has weekly digest enabled (global preference).
 */
export const getUserDigestPreference = internalQuery({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const pref = await ctx.db
      .query("emailPreferences")
      .withIndex("by_userId_projectId", (q) =>
        q.eq("userId", args.userId).eq("projectId", undefined)
      )
      .first();

    return pref?.weeklyDigestEmails ?? true;
  },
});

/**
 * Get a user's projects with activity from the past week.
 */
export const getProjectActivityForUser = internalQuery({
  args: {
    userId: v.string(),
    since: v.number(),
  },
  handler: async (ctx, args) => {
    // Owned projects
    const ownedProjects = await ctx.db
      .query("projects")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    // Projects where user is a member
    const memberRecords = await ctx.db
      .query("projectMembers")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("status"), "accepted"))
      .collect();

    // Deduplicate project IDs
    const projectIdSet = new Set<string>();
    const projectIds: Id<"projects">[] = [];

    for (const p of ownedProjects) {
      const key = String(p._id);
      if (!projectIdSet.has(key)) {
        projectIdSet.add(key);
        projectIds.push(p._id);
      }
    }
    for (const m of memberRecords) {
      const key = String(m.projectId);
      if (!projectIdSet.has(key)) {
        projectIdSet.add(key);
        projectIds.push(m.projectId);
      }
    }

    const results: {
      name: string;
      slug: string;
      activityCount: number;
      recentActivities: {
        action: string;
        details: string;
        userName: string;
        createdAt: number;
      }[];
    }[] = [];

    for (const projectId of projectIds) {
      const project = await ctx.db.get(projectId);
      if (!project || project.status !== "active") continue;

      const activities = await ctx.db
        .query("activity")
        .withIndex("by_createdAt", (q) =>
          q.eq("projectId", projectId).gte("createdAt", args.since)
        )
        .collect();

      if (activities.length === 0) continue;

      results.push({
        name: project.name,
        slug: project.slug,
        activityCount: activities.length,
        recentActivities: activities
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, 10)
          .map((a) => ({
            action: a.action,
            details: a.details,
            userName: a.userName,
            createdAt: a.createdAt,
          })),
      });
    }

    return results;
  },
});

/**
 * Send weekly digest emails to all eligible users.
 * Called by cron job every Monday at 9:00 AM UTC.
 */
export const sendWeeklyDigests = internalAction({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.runQuery(
      internal.emailNotifications.getAllUsersForDigest
    );

    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

    for (const user of users) {
      // Check preference
      const digestEnabled = await ctx.runQuery(
        internal.emailNotifications.getUserDigestPreference,
        { userId: user.id }
      );
      if (!digestEnabled) continue;

      // Get projects with recent activity
      const projectsWithActivity = await ctx.runQuery(
        internal.emailNotifications.getProjectActivityForUser,
        { userId: user.id, since: oneWeekAgo }
      );

      if (projectsWithActivity.length === 0) continue;

      // Send digest email
      await ctx.runAction(internal.emails.sendWeeklyDigestEmail, {
        toEmail: user.email,
        toName: user.name,
        projects: projectsWithActivity,
      });
    }
  },
});
