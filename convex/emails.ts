"use node";

import { v } from "convex/values";
import { Resend } from "resend";
import { internalAction } from "./_generated/server";
import {
  inviteEmailHtml,
  inviteEmailText,
  activityEmailHtml,
  activityEmailText,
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
    });

    if (error) {
      console.error("Failed to send activity email:", error);
      throw new Error(`Resend API error: ${error.message}`);
    }
  },
});
