/**
 * HTML email templates for Resend integration.
 *
 * All templates return plain HTML strings so they can be used from
 * both Node actions and edge environments.
 */

// ── Shared styles ──────────────────────────────────────────────────

const baseStyles = `
  body { margin: 0; padding: 0; background: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  .wrapper { max-width: 560px; margin: 0 auto; padding: 40px 20px; }
  .card { background: #ffffff; border-radius: 12px; border: 1px solid #e4e4e7; overflow: hidden; }
  .header { padding: 32px 32px 0; }
  .logo { font-size: 18px; font-weight: 700; color: #10b981; letter-spacing: -0.5px; }
  .content { padding: 24px 32px 32px; }
  h1 { margin: 0 0 8px; font-size: 20px; font-weight: 600; color: #09090b; }
  p { margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #52525b; }
  .detail-box { background: #f4f4f5; border-radius: 8px; padding: 16px; margin-bottom: 24px; }
  .detail-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 13px; }
  .detail-label { color: #71717a; }
  .detail-value { color: #09090b; font-weight: 500; }
  .btn { display: inline-block; padding: 10px 24px; background: #10b981; color: #ffffff !important; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: 500; }
  .btn-outline { display: inline-block; padding: 10px 24px; background: transparent; color: #52525b !important; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: 500; border: 1px solid #e4e4e7; margin-left: 8px; }
  .footer { padding: 24px 32px; text-align: center; }
  .footer p { font-size: 12px; color: #a1a1aa; margin: 0; }
  .activity-item { padding: 12px 0; border-bottom: 1px solid #f4f4f5; }
  .activity-item:last-child { border-bottom: none; }
  .activity-action { font-size: 13px; font-weight: 500; color: #09090b; }
  .activity-detail { font-size: 13px; color: #71717a; margin-top: 2px; }
  .activity-time { font-size: 12px; color: #a1a1aa; margin-top: 2px; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 500; }
  .badge-collaborator { background: #dbeafe; color: #1d4ed8; }
  .badge-viewer { background: #f3e8ff; color: #7c3aed; }
  .badge-owner { background: #dcfce7; color: #15803d; }
  .chip { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; background: #dcfce7; color: #15803d; margin: 2px 4px 2px 0; }
`;

function layout(body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>${baseStyles}</style>
</head>
<body>
  <div class="wrapper">
    ${body}
  </div>
</body>
</html>`;
}

// ── Project Invite Email ───────────────────────────────────────────

export interface InviteEmailParams {
  inviteeName: string;
  inviterName: string;
  projectName: string;
  role: "owner" | "collaborator" | "viewer";
  inviteLink: string;
}

export function inviteEmailHtml(params: InviteEmailParams): string {
  const { inviteeName, inviterName, projectName, role, inviteLink } = params;

  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const badgeClass =
    role === "collaborator"
      ? "badge-collaborator"
      : role === "viewer"
        ? "badge-viewer"
        : "badge-owner";

  return layout(`
    <div class="card">
      <div class="header">
        <div class="logo">ProductBrainBox</div>
      </div>
      <div class="content">
        <h1>You've been invited to a project</h1>
        <p>
          Hi${inviteeName ? ` ${inviteeName}` : ""},<br/>
          <strong>${inviterName}</strong> has invited you to collaborate on
          <strong>${projectName}</strong>.
        </p>
        <div class="detail-box">
          <table width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;">
            <tr>
              <td style="color:#71717a;padding:4px 0;">Project</td>
              <td style="color:#09090b;font-weight:500;text-align:right;padding:4px 0;">${projectName}</td>
            </tr>
            <tr>
              <td style="color:#71717a;padding:4px 0;">Your role</td>
              <td style="text-align:right;padding:4px 0;">
                <span class="badge ${badgeClass}">${roleLabel}</span>
              </td>
            </tr>
            <tr>
              <td style="color:#71717a;padding:4px 0;">Invited by</td>
              <td style="color:#09090b;font-weight:500;text-align:right;padding:4px 0;">${inviterName}</td>
            </tr>
          </table>
        </div>
        <p style="font-size:13px;color:#71717a;">
          Click the button below to view the invitation and join the project.
          If you don't have an account yet, you'll be able to create one.
        </p>
        <div style="text-align:center;padding:8px 0 0;">
          <a href="${inviteLink}" class="btn">Accept Invitation</a>
        </div>
      </div>
      <div class="footer">
        <p>If you weren't expecting this invite, you can safely ignore this email.</p>
        <p style="margin-top:8px;"><a href="https://productbrainbox.ai/settings" style="color:#10b981;text-decoration:none;">Manage email preferences</a></p>
      </div>
    </div>
  `);
}

export function inviteEmailText(params: InviteEmailParams): string {
  const { inviteeName, inviterName, projectName, role, inviteLink } = params;
  return [
    `Hi${inviteeName ? ` ${inviteeName}` : ""},`,
    "",
    `${inviterName} has invited you to collaborate on "${projectName}" as a ${role}.`,
    "",
    `Accept the invitation: ${inviteLink}`,
    "",
    "If you don't have a ProductBrainBox account yet, you'll be able to create one when you click the link.",
    "",
    "Manage email preferences: https://productbrainbox.ai/settings",
    "",
    "— ProductBrainBox",
  ].join("\n");
}

// ── Activity Update Email ──────────────────────────────────────────

export interface ActivityItem {
  action: string;
  details: string;
  userName: string;
  createdAt: number;
}

export interface ActivityEmailParams {
  recipientName: string;
  projectName: string;
  projectLink: string;
  activities: ActivityItem[];
}

function formatAction(action: string): string {
  return action
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function activityEmailHtml(params: ActivityEmailParams): string {
  const { recipientName, projectName, projectLink, activities } = params;

  const activityRows = activities
    .map(
      (a) => `
      <div class="activity-item">
        <div class="activity-action">${a.userName} &mdash; ${formatAction(a.action)}</div>
        <div class="activity-detail">${a.details}</div>
        <div class="activity-time">${timeAgo(a.createdAt)}</div>
      </div>`
    )
    .join("");

  return layout(`
    <div class="card">
      <div class="header">
        <div class="logo">ProductBrainBox</div>
      </div>
      <div class="content">
        <h1>Activity update for ${projectName}</h1>
        <p>
          Hi${recipientName ? ` ${recipientName}` : ""},<br/>
          Here's what's been happening in <strong>${projectName}</strong>:
        </p>
        <div style="margin-bottom:24px;">
          ${activityRows}
        </div>
        <div style="text-align:center;padding:8px 0 0;">
          <a href="${projectLink}" class="btn">View Project</a>
        </div>
      </div>
      <div class="footer">
        <p>You're receiving this because you're a member of ${projectName} on ProductBrainBox.</p>
        <p style="margin-top:8px;"><a href="https://productbrainbox.ai/settings" style="color:#10b981;text-decoration:none;">Manage email preferences</a></p>
      </div>
    </div>
  `);
}

export function activityEmailText(params: ActivityEmailParams): string {
  const { recipientName, projectName, projectLink, activities } = params;
  const lines = [
    `Hi${recipientName ? ` ${recipientName}` : ""},`,
    "",
    `Activity update for "${projectName}":`,
    "",
  ];

  for (const a of activities) {
    lines.push(`• ${a.userName} — ${formatAction(a.action)}: ${a.details}`);
  }

  lines.push(
    "",
    `View project: ${projectLink}`,
    "",
    "Manage email preferences: https://productbrainbox.ai/settings",
    "",
    "— ProductBrainBox"
  );
  return lines.join("\n");
}

// ── Project Created Email ─────────────────────────────────────────

export interface ProjectCreatedEmailParams {
  creatorName: string;
  projectName: string;
  projectDescription: string;
  projectType: string | null;
  focusAreas: string[];
  sprintDuration: number;
  startDate: string;
  endDate: string;
  isAiGenerated: boolean;
  aiModelLabel: string | null;
  projectLink: string;
  inviteLink: string;
}

function formatEmailDate(isoString: string): string {
  const normalized =
    isoString.includes("T") ? isoString : `${isoString}T00:00:00Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function projectCreatedEmailHtml(params: ProjectCreatedEmailParams): string {
  const {
    creatorName,
    projectName,
    projectDescription,
    projectType,
    focusAreas,
    sprintDuration,
    startDate,
    endDate,
    isAiGenerated,
    aiModelLabel,
    projectLink,
    inviteLink,
  } = params;

  const heading = isAiGenerated
    ? "Your project is being built"
    : "Your project is ready";

  const truncatedDesc =
    projectDescription.length > 200
      ? projectDescription.slice(0, 200) + "..."
      : projectDescription;

  const descriptionParagraph = projectDescription
    ? `<p style="font-size:13px;color:#71717a;margin:0 0 16px;">${truncatedDesc}</p>`
    : "";

  const typeRow = projectType
    ? `<tr>
        <td style="color:#71717a;padding:4px 0;">Type</td>
        <td style="color:#09090b;font-weight:500;text-align:right;padding:4px 0;">${projectType}</td>
      </tr>`
    : "";

  const aiRow = isAiGenerated
    ? `<tr>
        <td style="color:#71717a;padding:4px 0;">AI Plan</td>
        <td style="text-align:right;padding:4px 0;">
          <span style="color:#10b981;font-weight:500;">&#9679; Generating${aiModelLabel ? ` with ${aiModelLabel}` : ""}...</span>
        </td>
      </tr>`
    : "";

  const chipsHtml =
    focusAreas.length > 0
      ? `<div style="margin-bottom:24px;">
          <p style="font-size:13px;color:#71717a;margin:0 0 8px;">Focus areas</p>
          <div>${focusAreas.map((a) => `<span class="chip">${a}</span>`).join("")}</div>
        </div>`
      : "";

  const aiExplanation = isAiGenerated
    ? `<p style="font-size:13px;color:#71717a;">
        Your sprint plan is generating now. Phases, tasks, deliverables, and a daily schedule will appear as they're created.
      </p>`
    : "";

  return layout(`
    <div class="card">
      <div class="header">
        <div class="logo">ProductBrainBox</div>
      </div>
      <div class="content">
        <h1>${heading}</h1>
        <p>
          Hi${creatorName ? ` ${creatorName}` : ""},<br/>
          <strong>${projectName}</strong> has been created on ProductBrainBox.
        </p>
        ${descriptionParagraph}
        <div class="detail-box">
          <table width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;">
            <tr>
              <td style="color:#71717a;padding:4px 0;">Sprint</td>
              <td style="color:#09090b;font-weight:500;text-align:right;padding:4px 0;">${formatEmailDate(startDate)} &ndash; ${formatEmailDate(endDate)} (${sprintDuration} days)</td>
            </tr>
            ${typeRow}
            ${aiRow}
          </table>
        </div>
        ${chipsHtml}
        ${aiExplanation}
        <p style="font-size:13px;color:#71717a;">
          Design projects are better with collaborators. Invite someone to help review, contribute deliverables, or stay in the loop.
        </p>
        <div style="text-align:center;padding:8px 0 0;">
          <a href="${inviteLink}" class="btn">Invite a Collaborator</a>
          <a href="${projectLink}" class="btn-outline">View Project</a>
        </div>
      </div>
      <div class="footer">
        <p>You created this project on ProductBrainBox.</p>
        <p style="margin-top:8px;"><a href="https://productbrainbox.ai/settings" style="color:#10b981;text-decoration:none;">Manage email preferences</a></p>
      </div>
    </div>
  `);
}

// Exported for reuse in digest emails
export { formatAction, timeAgo };

export function projectCreatedEmailText(params: ProjectCreatedEmailParams): string {
  const {
    creatorName,
    projectName,
    projectDescription,
    projectType,
    focusAreas,
    sprintDuration,
    startDate,
    endDate,
    isAiGenerated,
    aiModelLabel,
    projectLink,
    inviteLink,
  } = params;

  const lines = [
    `Hi${creatorName ? ` ${creatorName}` : ""},`,
    "",
    `Your project "${projectName}" has been created on ProductBrainBox.`,
    "",
  ];

  if (projectDescription) {
    const truncated =
      projectDescription.length > 200
        ? projectDescription.slice(0, 200) + "..."
        : projectDescription;
    lines.push(truncated, "");
  }

  lines.push(
    `Sprint: ${formatEmailDate(startDate)} - ${formatEmailDate(endDate)} (${sprintDuration} days)`
  );

  if (projectType) {
    lines.push(`Type: ${projectType}`);
  }

  if (focusAreas.length > 0) {
    lines.push(`Focus areas: ${focusAreas.join(", ")}`);
  }

  lines.push("");

  if (isAiGenerated) {
    lines.push(
      `Your AI sprint plan is generating now${aiModelLabel ? ` using ${aiModelLabel}` : ""}. Phases, tasks, deliverables, and a daily schedule will appear as they're created.`,
      ""
    );
  }

  lines.push(
    "Design projects are better with collaborators. Invite someone to help review, contribute deliverables, or stay in the loop.",
    "",
    `Invite a collaborator: ${inviteLink}`,
    "",
    `View your project: ${projectLink}`,
    "",
    "Manage email preferences: https://productbrainbox.ai/settings",
    "",
    "— ProductBrainBox"
  );

  return lines.join("\n");
}

// ── Welcome Email ────────────────────────────────────────────────

export interface WelcomeEmailParams {
  userName: string;
  dashboardLink: string;
  settingsLink: string;
}

export function welcomeEmailHtml(params: WelcomeEmailParams): string {
  const { userName, dashboardLink, settingsLink } = params;

  return layout(`
    <div class="card">
      <div class="header">
        <div class="logo">ProductBrainBox</div>
      </div>
      <div class="content">
        <h1>Welcome to ProductBrainBox</h1>
        <p>
          Hi${userName ? ` ${userName}` : ""},<br/>
          Thanks for joining ProductBrainBox &mdash; the brainbox for product designers.
          Plan, manage, and deliver full product design projects from research through handoff.
        </p>
        <div class="detail-box">
          <p style="font-size:13px;font-weight:600;color:#09090b;margin:0 0 12px;">Quick start</p>
          <p style="font-size:13px;color:#52525b;margin:4px 0;">&#10003; Explore the AutoCrew demo project</p>
          <p style="font-size:13px;color:#52525b;margin:4px 0;">&#10003; Create your first project with AI sprint generation</p>
          <p style="font-size:13px;color:#52525b;margin:4px 0;">&#10003; Invite collaborators to review your work</p>
        </div>
        <div style="text-align:center;padding:8px 0 0;">
          <a href="${dashboardLink}" class="btn">Go to Dashboard</a>
        </div>
      </div>
      <div class="footer">
        <p>You created an account on ProductBrainBox.</p>
        <p style="margin-top:8px;"><a href="${settingsLink}" style="color:#10b981;text-decoration:none;">Manage email preferences</a></p>
      </div>
    </div>
  `);
}

export function welcomeEmailText(params: WelcomeEmailParams): string {
  const { userName, dashboardLink, settingsLink } = params;
  return [
    `Hi${userName ? ` ${userName}` : ""},`,
    "",
    "Welcome to ProductBrainBox — the brainbox for product designers.",
    "",
    "Quick start:",
    "- Explore the AutoCrew demo project",
    "- Create your first project with AI sprint generation",
    "- Invite collaborators to review your work",
    "",
    `Go to dashboard: ${dashboardLink}`,
    "",
    `Manage email preferences: ${settingsLink}`,
    "",
    "— ProductBrainBox",
  ].join("\n");
}

// ── Weekly Digest Email ──────────────────────────────────────────

export interface DigestProjectSummary {
  name: string;
  slug: string;
  activityCount: number;
  recentActivities: ActivityItem[];
}

export interface WeeklyDigestEmailParams {
  recipientName: string;
  projects: DigestProjectSummary[];
  appUrl: string;
  settingsLink: string;
}

export function weeklyDigestEmailHtml(params: WeeklyDigestEmailParams): string {
  const { recipientName, projects, appUrl, settingsLink } = params;

  const projectSections = projects
    .map(
      (p) => `
      <div style="margin-bottom:24px;">
        <p style="font-size:15px;font-weight:600;color:#09090b;margin:0 0 4px;">${p.name}</p>
        <p style="font-size:12px;color:#a1a1aa;margin:0 0 12px;">${p.activityCount} update${p.activityCount === 1 ? "" : "s"} this week</p>
        <div>
          ${p.recentActivities
            .slice(0, 5)
            .map(
              (a) => `
            <div class="activity-item">
              <div class="activity-action">${a.userName} &mdash; ${formatAction(a.action)}</div>
              <div class="activity-detail">${a.details}</div>
            </div>`
            )
            .join("")}
        </div>
        <div style="margin-top:12px;">
          <a href="${appUrl}/${p.slug}" style="font-size:13px;color:#10b981;text-decoration:none;font-weight:500;">View ${p.name} &rarr;</a>
        </div>
      </div>`
    )
    .join('<hr style="border:none;border-top:1px solid #f4f4f5;margin:0;" />');

  return layout(`
    <div class="card">
      <div class="header">
        <div class="logo">ProductBrainBox</div>
      </div>
      <div class="content">
        <h1>Your weekly digest</h1>
        <p>
          Hi${recipientName ? ` ${recipientName}` : ""},<br/>
          Here's what happened in your projects this week:
        </p>
        ${projectSections}
      </div>
      <div class="footer">
        <p>You're receiving this weekly digest from ProductBrainBox.</p>
        <p style="margin-top:8px;"><a href="${settingsLink}" style="color:#10b981;text-decoration:none;">Manage email preferences</a></p>
      </div>
    </div>
  `);
}

export function weeklyDigestEmailText(params: WeeklyDigestEmailParams): string {
  const { recipientName, projects, appUrl, settingsLink } = params;
  const lines = [
    `Hi${recipientName ? ` ${recipientName}` : ""},`,
    "",
    "Your weekly digest from ProductBrainBox:",
    "",
  ];

  for (const p of projects) {
    lines.push(
      `${p.name} (${p.activityCount} update${p.activityCount === 1 ? "" : "s"}):`
    );
    for (const a of p.recentActivities.slice(0, 5)) {
      lines.push(`  - ${a.userName} — ${formatAction(a.action)}: ${a.details}`);
    }
    lines.push(`  View: ${appUrl}/${p.slug}`, "");
  }

  lines.push(
    `Manage email preferences: ${settingsLink}`,
    "",
    "— ProductBrainBox"
  );
  return lines.join("\n");
}
