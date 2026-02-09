"use node";

import { v } from "convex/values";
import { Resend } from "resend";
import { internalAction } from "./_generated/server";
import {
  inviteEmailHtml,
  inviteEmailText,
  activityEmailHtml,
  activityEmailText,
  projectCreatedEmailHtml,
  projectCreatedEmailText,
  welcomeEmailHtml,
  welcomeEmailText,
  weeklyDigestEmailHtml,
  weeklyDigestEmailText,
  type ActivityItem,
} from "./lib/email_templates";

function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY environment variable is not set. " +
        "Add it via `npx convex env set RESEND_API_KEY <key>`."
    );
  }
  return new Resend(apiKey);
}

function getFromAddress(): string {
  return process.env.RESEND_FROM_ADDRESS ?? "ProductBrainBox <noreply@productbrainbox.ai>";
}

function getAppUrl(): string {
  return process.env.APP_URL ?? "https://productbrainbox.ai";
}

function unsubscribeHeaders(): Record<string, string> {
  const settingsUrl = `${getAppUrl()}/settings`;
  return {
    "List-Unsubscribe": `<${settingsUrl}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

// ── Send project invitation email ──────────────────────────────────

export const sendInviteEmail = internalAction({
  args: {
    toEmail: v.string(),
    toName: v.string(),
    inviterName: v.string(),
    projectName: v.string(),
    role: v.union(
      v.literal("owner"),
      v.literal("collaborator"),
      v.literal("viewer")
    ),
    inviteToken: v.string(),
  },
  handler: async (_ctx, args) => {
    const resend = getResend();
    const appUrl = getAppUrl();
    const inviteLink = `${appUrl}/invite/${args.inviteToken}`;

    const html = inviteEmailHtml({
      inviteeName: args.toName,
      inviterName: args.inviterName,
      projectName: args.projectName,
      role: args.role,
      inviteLink,
    });

    const text = inviteEmailText({
      inviteeName: args.toName,
      inviterName: args.inviterName,
      projectName: args.projectName,
      role: args.role,
      inviteLink,
    });

    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: args.toEmail,
      subject: `${args.inviterName} invited you to ${args.projectName} on ProductBrainBox`,
      html,
      text,
      headers: unsubscribeHeaders(),
    });

    if (error) {
      console.error("Failed to send invite email:", error);
      throw new Error(`Resend API error: ${error.message}`);
    }
  },
});

// ── Send activity update email ─────────────────────────────────────

export const sendActivityEmail = internalAction({
  args: {
    toEmail: v.string(),
    toName: v.string(),
    projectName: v.string(),
    projectSlug: v.string(),
    activities: v.array(
      v.object({
        action: v.string(),
        details: v.string(),
        userName: v.string(),
        createdAt: v.number(),
      })
    ),
  },
  handler: async (_ctx, args) => {
    const resend = getResend();
    const appUrl = getAppUrl();
    const projectLink = `${appUrl}/${args.projectSlug}`;

    const activities: ActivityItem[] = args.activities;

    const html = activityEmailHtml({
      recipientName: args.toName,
      projectName: args.projectName,
      projectLink,
      activities,
    });

    const text = activityEmailText({
      recipientName: args.toName,
      projectName: args.projectName,
      projectLink,
      activities,
    });

    const count = activities.length;
    const subject =
      count === 1
        ? `New activity in ${args.projectName}`
        : `${count} new activities in ${args.projectName}`;

    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: args.toEmail,
      subject,
      html,
      text,
      headers: unsubscribeHeaders(),
    });

    if (error) {
      console.error("Failed to send activity email:", error);
      throw new Error(`Resend API error: ${error.message}`);
    }
  },
});

// ── Send project created email ───────────────────────────────────

export const sendProjectCreatedEmail = internalAction({
  args: {
    toEmail: v.string(),
    toName: v.string(),
    projectName: v.string(),
    projectDescription: v.string(),
    projectType: v.union(v.string(), v.null()),
    focusAreas: v.array(v.string()),
    sprintDuration: v.number(),
    startDate: v.string(),
    endDate: v.string(),
    isAiGenerated: v.boolean(),
    aiModelLabel: v.union(v.string(), v.null()),
    slug: v.string(),
  },
  handler: async (_ctx, args) => {
    const resend = getResend();
    const appUrl = getAppUrl();
    const projectLink = `${appUrl}/${args.slug}`;
    const inviteLink = `${appUrl}/${args.slug}/settings/members`;

    const html = projectCreatedEmailHtml({
      creatorName: args.toName,
      projectName: args.projectName,
      projectDescription: args.projectDescription,
      projectType: args.projectType,
      focusAreas: args.focusAreas,
      sprintDuration: args.sprintDuration,
      startDate: args.startDate,
      endDate: args.endDate,
      isAiGenerated: args.isAiGenerated,
      aiModelLabel: args.aiModelLabel,
      projectLink,
      inviteLink,
    });

    const text = projectCreatedEmailText({
      creatorName: args.toName,
      projectName: args.projectName,
      projectDescription: args.projectDescription,
      projectType: args.projectType,
      focusAreas: args.focusAreas,
      sprintDuration: args.sprintDuration,
      startDate: args.startDate,
      endDate: args.endDate,
      isAiGenerated: args.isAiGenerated,
      aiModelLabel: args.aiModelLabel,
      projectLink,
      inviteLink,
    });

    const subject = args.isAiGenerated
      ? `${args.projectName} is being generated on ProductBrainBox`
      : `${args.projectName} created on ProductBrainBox`;

    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: args.toEmail,
      subject,
      html,
      text,
      headers: unsubscribeHeaders(),
    });

    if (error) {
      console.error("Failed to send project created email:", error);
      throw new Error(`Resend API error: ${error.message}`);
    }
  },
});

// ── Send welcome email ───────────────────────────────────────────

export const sendWelcomeEmail = internalAction({
  args: {
    toEmail: v.string(),
    toName: v.string(),
  },
  handler: async (_ctx, args) => {
    const resend = getResend();
    const appUrl = getAppUrl();
    const dashboardLink = `${appUrl}/projects`;
    const settingsLink = `${appUrl}/settings`;

    const html = welcomeEmailHtml({
      userName: args.toName,
      dashboardLink,
      settingsLink,
    });

    const text = welcomeEmailText({
      userName: args.toName,
      dashboardLink,
      settingsLink,
    });

    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: args.toEmail,
      subject: "Welcome to ProductBrainBox",
      html,
      text,
      headers: unsubscribeHeaders(),
    });

    if (error) {
      console.error("Failed to send welcome email:", error);
      throw new Error(`Resend API error: ${error.message}`);
    }
  },
});

// ── Send weekly digest email ─────────────────────────────────────

export const sendWeeklyDigestEmail = internalAction({
  args: {
    toEmail: v.string(),
    toName: v.string(),
    projects: v.array(
      v.object({
        name: v.string(),
        slug: v.string(),
        activityCount: v.number(),
        recentActivities: v.array(
          v.object({
            action: v.string(),
            details: v.string(),
            userName: v.string(),
            createdAt: v.number(),
          })
        ),
      })
    ),
  },
  handler: async (_ctx, args) => {
    const resend = getResend();
    const appUrl = getAppUrl();
    const settingsLink = `${appUrl}/settings`;

    const html = weeklyDigestEmailHtml({
      recipientName: args.toName,
      projects: args.projects,
      appUrl,
      settingsLink,
    });

    const text = weeklyDigestEmailText({
      recipientName: args.toName,
      projects: args.projects,
      appUrl,
      settingsLink,
    });

    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: args.toEmail,
      subject: "Your weekly ProductBrainBox digest",
      html,
      text,
      headers: unsubscribeHeaders(),
    });

    if (error) {
      console.error("Failed to send weekly digest email:", error);
      throw new Error(`Resend API error: ${error.message}`);
    }
  },
});
