import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import Google from "@auth/core/providers/google";
import type { Id } from "./_generated/dataModel";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password, Google],
  callbacks: {
    async createOrUpdateUser(ctx, args) {
      // Normalize email to lowercase for consistent lookups
      const email = args.profile.email?.toLowerCase().trim();
      if (!email) {
        throw new Error("Email is required");
      }

      // Check if user already exists by email (cast to any to bypass strict typing)
      const existingUser = await (ctx.db as any)
        .query("users")
        .withIndex("by_email", (q: any) => q.eq("email", email))
        .first();

      let userId: Id<"users">;

      if (existingUser) {
        userId = existingUser._id as Id<"users">;
        // Update profile info if provided and missing
        const updates: Record<string, any> = {};
        
        if (args.profile.name && !existingUser.name) {
          updates.name = args.profile.name;
        }
        if (args.profile.pictureUrl && !existingUser.pictureUrl) {
          updates.pictureUrl = args.profile.pictureUrl;
        }
        // Ensure email is normalized
        if (existingUser.email !== email) {
          updates.email = email;
        }
        
        if (Object.keys(updates).length > 0) {
          await ctx.db.patch(userId, updates);
        }
      } else {
        // Create new user with normalized email
        userId = await ctx.db.insert("users", {
          name: args.profile.name,
          email: email,
          pictureUrl: args.profile.pictureUrl,
        });
      }

      // Link to projectMembers if email matches (cast to any to bypass strict typing)
      const member = await (ctx.db as any)
        .query("projectMembers")
        .withIndex("by_email", (q: any) => q.eq("email", email))
        .first();

      if (member && !member.userId) {
        await ctx.db.patch(member._id, {
          userId: userId as string,
          name: member.name === "Super Admin" && args.profile.name ? args.profile.name : member.name,
          avatarUrl: args.profile.pictureUrl ?? member.avatarUrl,
          status: "accepted",
        });
      }

      // Auto-link first user to seeded AutoCrew project (if it exists with placeholder userId)
      try {
        const seedProject = await (ctx.db as any)
          .query("projects")
          .withIndex("by_slug", (q: any) => q.eq("slug", "autocrew"))
          .first();

        if (seedProject && seedProject.userId === "seed-user-001") {
          // First user gets the seed project
          await ctx.db.patch(seedProject._id, { userId: userId as string, updatedAt: Date.now() });

          // Create projectMember entry if doesn't exist
          const existingMember = await (ctx.db as any)
            .query("projectMembers")
            .withIndex("by_projectId", (q: any) => q.eq("projectId", seedProject._id))
            .filter((q: any) => q.eq(q.field("userId"), userId as string))
            .first();

          if (!existingMember) {
            await ctx.db.insert("projectMembers", {
              projectId: seedProject._id,
              userId: userId as string,
              email: email,
              name: args.profile.name ?? "User",
              role: "owner",
              invitedBy: "system",
              inviteToken: `auto-link-${Date.now()}`,
              invitedAt: Date.now(),
              status: "accepted",
              createdAt: Date.now(),
              updatedAt: Date.now(),
            });
          }
        }
      } catch (error) {
        // Log but don't fail authentication if auto-linking fails
        console.warn("Failed to auto-link user to seed project:", error);
      }

      return userId;
    },
  },
});
