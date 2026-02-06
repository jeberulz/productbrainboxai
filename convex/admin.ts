// convex/admin.ts
// Admin utilities for managing production database
// Run with: npx convex run admin:createSuperAdmin
// Or: npx convex run admin:linkUserToSeededProject

import { internalMutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { v } from "convex/values";

/**
 * Fix the super admin user's name in the database.
 * Run with: npx convex run admin:fixUserName
 */
export const fixUserName = internalMutation({
  args: {},
  handler: async (ctx) => {
    const email = "iseghohi.john@gmail.com";
    const name = "John Iseghohi";

    // Find user by email
    const user = await (ctx.db as any)
      .query("users")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();

    if (!user) {
      return { status: "error", message: `User with email ${email} not found.` };
    }

    // Update the user's name
    await ctx.db.patch(user._id as Id<"users">, { name });

    // Also update projectMembers if exists
    const member = await ctx.db
      .query("projectMembers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .first();

    if (member) {
      await ctx.db.patch(member._id, { name });
    }

    return {
      status: "success",
      message: `Updated user name to "${name}" for ${email}`,
    };
  },
});

export const createSuperAdmin = internalMutation({
  args: {},
  handler: async (ctx) => {
    // 1. Ensure project exists (idempotent seed)
    // We can call the other mutation directly if we were in a normal function,
    // but here we'll just replicate the check or trust the seed logic.
    // Actually, let's just query for the project first.
    
    let project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
      .first();

    if (!project) {
        // If it doesn't exist, we can't easily call another mutation from here 
        // without `ctx.runMutation` which is for internal actions? 
        // No, internalMutation can't call another mutation directly in the same transaction easily
        // unless we extract logic.
        // For simplicity, I'll ask the user to run seed first, OR I will duplicate the simple insert logic here
        // or just return an error telling them to run seed.
        // ACTUALLY, I can just error out if seed hasn't run.
        return {
             status: "error", 
             message: "Project 'autocrew' not found. Please run 'npx convex run seed:seedDatabase' first." 
        };
    }

    const email = "iseghohi.john@gmail.com";

    // 2. Check if member already exists
    const existingMember = await ctx.db
        .query("projectMembers")
        .withIndex("by_projectId", (q) => q.eq("projectId", project!._id))
        .filter((q) => q.eq(q.field("email"), email))
        .first();

    if (existingMember) {
        // Update to owner just in case
        await ctx.db.patch(existingMember._id, { role: "owner", status: "accepted" });
        return { status: "success", message: `Updated existing member ${email} to Owner role.` };
    }

    // 3. Create Member
    await ctx.db.insert("projectMembers", {
        projectId: project._id,
        email: email,
        name: "Super Admin", // Will be updated on login/accept
        role: "owner",
        invitedBy: "system",
        inviteToken: "system-auto-generated", // Dummy token
        invitedAt: Date.now(),
        status: "accepted", // Pre-accept them so they just need to link userId
        // userId is missing -> will be linked when they sign up? 
        // We need a mechanism to link them.
    });

    return { 
        status: "success", 
        message: `Created Super Admin member for ${email}. When you sign up, you will be linked to this member record.` 
    };
  },
});

/**
 * Link the logged-in user to the seeded AutoCrew project.
 * This mutation looks up the user by their email in the users table,
 * finds the matching projectMembers record, and links them.
 * It also updates the project's userId to make the user the owner.
 * 
 * Run with: npx convex run admin:linkUserToSeededProject
 */
export const linkUserToSeededProject = internalMutation({
  args: {},
  handler: async (ctx) => {
    const email = "iseghohi.john@gmail.com";

    // 1. Find the user by email in the users table
    const user = await (ctx.db as any)
      .query("users")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();

    if (!user) {
      return {
        status: "error",
        message: `User with email ${email} not found. Please sign up first.`,
      };
    }

    const userId = user._id as string;

    // 2. Find the AutoCrew project
    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
      .first();

    if (!project) {
      return {
        status: "error",
        message: "Project 'autocrew' not found. Please run 'npx convex run seed:seedDatabase' first.",
      };
    }

    // 3. Update project userId to the logged-in user
    await ctx.db.patch(project._id, {
      userId: userId,
      updatedAt: Date.now(),
    });

    // 4. Find and update the projectMembers record
    const member = await ctx.db
      .query("projectMembers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .first();

    if (member) {
      await ctx.db.patch(member._id, {
        userId: userId,
        status: "accepted",
      });
    }

    return {
      status: "success",
      message: `Linked user ${email} (ID: ${userId}) to AutoCrew project as owner.`,
    };
  },
});

/**
 * Reset the AutoCrew project to initial state.
 * - All tasks set to "backlog" status
 * - All deliverables set to "not_started" status
 * - Clear any completedAt timestamps and actualHours
 * 
 * Run with: npx convex run admin:resetProjectToInitialState
 */
export const resetProjectToInitialState = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Find the AutoCrew project
    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
      .first();

    if (!project) {
      return {
        status: "error",
        message: "Project 'autocrew' not found. Please run 'npx convex run seed:seedDatabase' first.",
      };
    }

    // Reset all tasks to backlog
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();

    let tasksReset = 0;
    for (const task of tasks) {
      await ctx.db.patch(task._id, {
        status: "backlog",
        actualHours: undefined,
        completedAt: undefined,
        updatedAt: Date.now(),
      });
      tasksReset++;
    }

    // Reset all deliverables to not_started
    const deliverables = await ctx.db
      .query("deliverables")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();

    let deliverablesReset = 0;
    for (const d of deliverables) {
      await ctx.db.patch(d._id, {
        status: "not_started",
      });
      deliverablesReset++;
    }

    // Clear all orphaned activity entries
    const activities = await ctx.db
      .query("activity")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();

    let activitiesDeleted = 0;
    for (const activity of activities) {
      await ctx.db.delete(activity._id);
      activitiesDeleted++;
    }

    return {
      status: "success",
      message: `Reset ${tasksReset} tasks to "backlog", ${deliverablesReset} deliverables to "not_started", and cleared ${activitiesDeleted} activity entries. Project is ready for fresh design work!`,
    };
  },
});

/**
 * Completely delete the AutoCrew project and all related data.
 * This allows a complete fresh re-seed with all updated data.
 *
 * Run with: npx convex run admin:deleteAutoCrewProject
 */
export const deleteAutoCrewProject = internalMutation({
  args: {},
  handler: async (ctx) => {
    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
      .first();

    if (!project) {
      return {
        status: "error",
        message: "Project 'autocrew' not found.",
      };
    }

    let deletedCounts = {
      tasks: 0,
      deliverables: 0,
      phases: 0,
      dailySchedule: 0,
      research: 0,
      activity: 0,
      comments: 0,
      notifications: 0,
      projectMembers: 0,
    };

    // Delete all tasks
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();
    for (const task of tasks) {
      await ctx.db.delete(task._id);
      deletedCounts.tasks++;
    }

    // Delete all deliverables
    const deliverables = await ctx.db
      .query("deliverables")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();
    for (const d of deliverables) {
      await ctx.db.delete(d._id);
      deletedCounts.deliverables++;
    }

    // Delete all phases
    const phases = await ctx.db
      .query("phases")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();
    for (const phase of phases) {
      await ctx.db.delete(phase._id);
      deletedCounts.phases++;
    }

    // Delete all daily schedule entries
    const schedules = await ctx.db
      .query("dailySchedule")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();
    for (const schedule of schedules) {
      await ctx.db.delete(schedule._id);
      deletedCounts.dailySchedule++;
    }

    // Delete all research entries
    const research = await ctx.db
      .query("research")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();
    for (const entry of research) {
      await ctx.db.delete(entry._id);
      deletedCounts.research++;
    }

    // Delete all activity
    const activities = await ctx.db
      .query("activity")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();
    for (const activity of activities) {
      await ctx.db.delete(activity._id);
      deletedCounts.activity++;
    }

    // Delete all comments (if any)
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();
    for (const comment of comments) {
      await ctx.db.delete(comment._id);
      deletedCounts.comments++;
    }

    // Delete all notifications (if any)
    const notifications = await ctx.db
      .query("notifications")
      .filter((q) => q.eq(q.field("projectId"), project._id))
      .collect();
    for (const notification of notifications) {
      await ctx.db.delete(notification._id);
      deletedCounts.notifications++;
    }

    // Delete all project members
    const members = await ctx.db
      .query("projectMembers")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();
    for (const member of members) {
      await ctx.db.delete(member._id);
      deletedCounts.projectMembers++;
    }

    // Finally, delete the project itself
    await ctx.db.delete(project._id);

    return {
      status: "success",
      message: `Completely deleted AutoCrew project and all related data:
      - Tasks: ${deletedCounts.tasks}
      - Deliverables: ${deletedCounts.deliverables}
      - Phases: ${deletedCounts.phases}
      - Daily Schedule: ${deletedCounts.dailySchedule}
      - Research: ${deletedCounts.research}
      - Activity: ${deletedCounts.activity}
      - Comments: ${deletedCounts.comments}
      - Notifications: ${deletedCounts.notifications}
      - Project Members: ${deletedCounts.projectMembers}

Now run 'npx convex run seed:seedDatabase' to re-seed with updated data.`,
    };
  },
});

/**
 * Delete all research entries for the AutoCrew project.
 * This allows you to re-seed research data with updated scores and ordering.
 *
 * Run with: npx convex run admin:deleteResearchEntries
 */
export const deleteResearchEntries = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Find the AutoCrew project
    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
      .first();

    if (!project) {
      return {
        status: "error",
        message: "Project 'autocrew' not found.",
      };
    }

    // Delete all research entries
    const research = await ctx.db
      .query("research")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();

    let deletedCount = 0;
    for (const entry of research) {
      await ctx.db.delete(entry._id);
      deletedCount++;
    }

    return {
      status: "success",
      message: `Deleted ${deletedCount} research entries. Now run 'npx convex run seed:seedDatabase' to re-seed with updated data.`,
    };
  },
});

/**
 * Link the seeded AutoCrew project to a specific user by userId.
 * More flexible than linkUserToSeededProject as it accepts any userId.
 *
 * Usage:
 *   npx convex run admin:linkSeedProjectToUser '{"userId":"[user-id]"}' --prod
 */
export const linkSeedProjectToUser = internalMutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const { userId } = args;

    // Verify the user exists
    const user = await ctx.db.get(userId);
    if (!user) {
      return {
        status: "error",
        message: `User ${userId} not found.`,
      };
    }

    // Find the AutoCrew project
    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
      .first();

    if (!project) {
      return {
        status: "error",
        message: "Project 'autocrew' not found. Run 'npx convex run seed:seedDatabase' first.",
      };
    }

    // Check if project is already linked to this user
    if (project.userId === userId) {
      return {
        status: "skipped",
        message: `Project already linked to user ${user.name} (${user.email})`,
        projectId: project._id,
      };
    }

    // Update project owner
    await ctx.db.patch(project._id, {
      userId: userId,
      updatedAt: Date.now(),
    });

    // Check if projectMember already exists
    const existingMember = await ctx.db
      .query("projectMembers")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .filter((q) => q.eq(q.field("userId"), userId))
      .first();

    if (!existingMember) {
      // Add user as project member with owner role
      await ctx.db.insert("projectMembers", {
        projectId: project._id,
        userId: userId,
        email: user.email,
        name: user.name,
        role: "owner",
        invitedBy: "system",
        inviteToken: `auto-link-${Date.now()}`,
        invitedAt: Date.now(),
        status: "accepted",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    } else {
      // Update existing member to owner and accepted
      await ctx.db.patch(existingMember._id, {
        role: "owner",
        status: "accepted",
        userId: userId,
      });
    }

    return {
      status: "success",
      message: `Project linked to user ${user.name} (${user.email})`,
      projectId: project._id,
      userId: userId,
    };
  },
});

/**
 * Debug query to check database state and identity format
 * Run with: npx convex run admin:debugProjectAccess
 */
export const debugProjectAccess = internalMutation({
  args: {},
  handler: async (ctx) => {
    const email = "iseghohi.john@gmail.com";

    // Get user
    const user = await (ctx.db as any)
      .query("users")
      .withIndex("by_email", (q: any) => q.eq("email", email))
      .first();

    // Get project
    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
      .first();

    // Get projectMember
    const member = await ctx.db
      .query("projectMembers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .first();

    // Get all authAccounts for this user to find the subject
    const authAccounts = await (ctx.db as any)
      .query("authAccounts")
      .collect();
    
    const userAccount = authAccounts.find((a: any) => a.userId === user?._id);

    return {
      user: user ? { _id: user._id, email: user.email } : null,
      project: project ? { _id: project._id, userId: project.userId, slug: project.slug } : null,
      member: member ? { _id: member._id, userId: member.userId, email: member.email, status: member.status } : null,
      authAccount: userAccount ? { _id: userAccount._id, provider: userAccount.provider, userId: userAccount.userId } : null,
      allAuthAccounts: authAccounts.length,
    };
  },
});
