import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import Google from "@auth/core/providers/google";
import type { DataModel, Id } from "./_generated/dataModel";
import type { GenericDatabaseWriter } from "convex/server";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password, Google],
  callbacks: {
    async createOrUpdateUser(ctx, args) {
      // Cast to typed db — the auth callback's ctx.db is generic
      const db = ctx.db as unknown as GenericDatabaseWriter<DataModel>;

      // Normalize email to lowercase for consistent lookups
      const email = args.profile.email?.toLowerCase().trim();
      if (!email) {
        throw new Error("Email is required");
      }
      const profileName =
        typeof args.profile.name === "string" ? args.profile.name : undefined;
      const profilePictureUrl =
        typeof args.profile.pictureUrl === "string"
          ? args.profile.pictureUrl
          : undefined;

      // Check if user already exists by email
      const existingUser = await db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", email))
        .first();

      let userId: Id<"users">;

      if (existingUser) {
        userId = existingUser._id as Id<"users">;
        // Update profile info if provided and missing
        const updates: Record<string, string> = {};

        if (profileName && !existingUser.name) {
          updates.name = profileName;
        }
        if (profilePictureUrl && !existingUser.pictureUrl) {
          updates.pictureUrl = profilePictureUrl;
        }
        // Ensure email is normalized
        if (existingUser.email !== email) {
          updates.email = email;
        }
        
        if (Object.keys(updates).length > 0) {
          await db.patch(userId, updates);
        }
      } else {
        // Create new user with normalized email
        userId = await db.insert("users", {
          name: profileName,
          email: email,
          pictureUrl: profilePictureUrl,
        });
      }

      // Link to ALL pending projectMembers if email matches
      const pendingMembers = await db
        .query("projectMembers")
        .withIndex("by_email", (q) => q.eq("email", email))
        .collect();

      for (const member of pendingMembers) {
        if (!member.userId && member.status === "pending") {
          try {
            await db.patch(member._id, {
              userId: String(userId),
              name: member.name === "Super Admin" && profileName ? profileName : member.name,
              avatarUrl: profilePictureUrl ?? member.avatarUrl,
              status: "accepted" as const,
              acceptedAt: Date.now(),
            });
          } catch (error) {
            // Log but don't fail authentication if linking a pending member fails
            console.warn("Failed to link pending project member:", member._id, error);
          }
        }
      }

      // Auto-link first user to seeded AutoCrew project (if it exists with placeholder userId)
      try {
        const seedProject = await db
          .query("projects")
          .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
          .first();

        if (seedProject && seedProject.userId === "seed-user-001") {
          // First user gets the seed project
          await db.patch(seedProject._id, { userId: String(userId), updatedAt: Date.now() });

          // Create projectMember entry if doesn't exist
          const existingMember = await db
            .query("projectMembers")
            .withIndex("by_projectId", (q) => q.eq("projectId", seedProject._id))
            .filter((q) => q.eq(q.field("userId"), String(userId)))
            .first();

          if (!existingMember) {
            await db.insert("projectMembers", {
              projectId: seedProject._id,
              userId: String(userId),
              email: email,
              name: profileName ?? "User",
              role: "owner" as const,
              invitedBy: "system",
              inviteToken: `auto-link-${Date.now()}`,
              invitedAt: Date.now(),
              status: "accepted" as const,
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
