import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { internalMutation } from "./_generated/server";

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
