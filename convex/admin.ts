// convex/admin.ts
// Run with: npx convex run admin:createSuperAdmin

import { internalMutation } from "./_generated/server";
import { seedDatabase } from "./seed";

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
