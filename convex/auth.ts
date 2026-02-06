import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import Google from "@auth/core/providers/google";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [Password, Google],
  callbacks: {
    async createOrUpdateUser(ctx, args) {
      // 1. Create/update the user via default behavior
      const userId = await ctx.db.insert("users", {
        name: args.profile.name,
        email: args.profile.email,
        pictureUrl: args.profile.pictureUrl,
        // any other fields you might want
      });

      // 2. Link to projectMembers if email matches
      if (args.profile.email) {
        // cast to any to bypass strict type checking for now since we know the schema
        const member = await (ctx.db as any)
          .query("projectMembers")
          .withIndex("by_email", (q: any) => q.eq("email", args.profile.email))
          .first();

        if (member) {
          await ctx.db.patch(member._id, {
            userId: userId,
            // Update name/avatar if they weren't set on the member record
            name: member.name === "Super Admin" && args.profile.name ? args.profile.name : member.name,
            avatarUrl: args.profile.pictureUrl ?? member.avatarUrl,
            status: "accepted", // Auto-accept if they just signed up matching an invite/seed
          });
        }
      }

      return userId;
    },
  },
});
