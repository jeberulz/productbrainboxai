import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import Google from "@auth/core/providers/google";
import type { Id } from "./_generated/dataModel";

export const { auth, signIn, signOut, store } = convexAuth({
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

      return userId;
    },
  },
});
