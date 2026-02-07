# ProductBrainBox — Build Prompt for Claude Code

**Domain:** productbrainbox.ai

---

## Project Overview

Build a web app called **ProductBrainBox** — the brainbox for product designers. A dedicated workspace where designers plan, manage, and deliver full product design projects from research through handoff.

ProductBrainBox gives product designers a 360 approach to running design projects. Not just task tracking. It covers the entire design lifecycle: research, brand strategy, visual identity, design systems, product UI, prototyping, developer handoff, and comms strategy — all in one structured tool.

Core UX inspiration: **Linear app** (keyboard-first, fast, minimal, dark mode default, command palette, smooth animations). But the UI components and visual style come from **shadcn/ui Lyra preset with Emerald theme**. The UX is Linear. The UI is shadcn Lyra.

This is NOT a generic project manager. Every feature serves the product design workflow. The target user is a senior product designer who also codes and wants a tool that matches how they actually work.

The core "brainbox" feature is AI-powered sprint plan generation. When a user creates a new project, they describe it and the AI generates a complete sprint plan — phases, tasks, deliverables, daily schedule, and research brief — written directly to the database in real time. Users can edit, customize, or regenerate any part of the generated plan.

The app ships preloaded with a real sprint plan (AutoCrew AI automation product) so new users see a populated workspace immediately — not empty states.

For the full AI generation specification, see **ProductBrainBox_AI_Sprint_Generation.md**.

**Note:** The marketing/landing page (productbrainbox.ai homepage) is built and maintained in a **separate repository**. This codebase contains only the authenticated application.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, server components by default, client components only when needed)
- **Database**: Convex (real-time backend, no REST APIs, no polling)
- **Auth**: Better Auth
- **UI Components**: shadcn/ui (Lyra style, Emerald theme, Gray base, Radix UI)
- **Styling**: Tailwind CSS v4
- **Icons**: HugeIcons (NOT Lucide — matches the shadcn Lyra preset)
- **Font**: Geist Sans + Geist Mono (NOT Inter — matches the shadcn Lyra preset)
- **Animations**: Framer Motion (subtle, Linear-style transitions — use sparingly)
- **Deployment**: Vercel

---

## shadcn/ui Configuration

### CRITICAL: The app UI must follow this exact shadcn preset

The product UI (everything behind auth at /app/*) follows this shadcn preset exactly. Do not deviate.

Reference URL:
https://ui.shadcn.com/create?base=radix&style=lyra&baseColor=gray&theme=emerald&iconLibrary=hugeicons&font=geist&menuAccent=subtle&menuColor=default&radius=default

```
Base:         Radix UI
Style:        Lyra
Base Color:   Gray
Theme:        Emerald
Icon Library: HugeIcons
Font:         Geist
Radius:       Default (0.625rem)
Menu Color:   Default
Menu Accent:  Subtle
```

### shadcn Init Command

```bash
npx shadcn@latest init \
  --style lyra \
  --base-color gray \
  --theme emerald \
  --icon-library hugeicons \
  --css-variables
```

### CSS Theme Variables (use these exactly in globals.css)

```css
@layer base {
  :root {
    --background: oklch(1 0 0);
    --foreground: oklch(0.13 0.028 261.692);
    --card: oklch(1 0 0);
    --card-foreground: oklch(0.13 0.028 261.692);
    --popover: oklch(1 0 0);
    --popover-foreground: oklch(0.13 0.028 261.692);
    --primary: oklch(0.60 0.13 163);
    --primary-foreground: oklch(0.98 0.02 166);
    --secondary: oklch(0.967 0.001 286.375);
    --secondary-foreground: oklch(0.21 0.006 285.885);
    --muted: oklch(0.967 0.003 264.542);
    --muted-foreground: oklch(0.551 0.027 264.364);
    --accent: oklch(0.967 0.003 264.542);
    --accent-foreground: oklch(0.21 0.034 264.665);
    --destructive: oklch(0.577 0.245 27.325);
    --border: oklch(0.928 0.006 264.531);
    --input: oklch(0.928 0.006 264.531);
    --ring: oklch(0.707 0.022 261.325);
    --chart-1: oklch(0.85 0.13 165);
    --chart-2: oklch(0.77 0.15 163);
    --chart-3: oklch(0.70 0.15 162);
    --chart-4: oklch(0.60 0.13 163);
    --chart-5: oklch(0.51 0.10 166);
    --radius: 0.625rem;
    --sidebar: oklch(0.985 0.002 247.839);
    --sidebar-foreground: oklch(0.13 0.028 261.692);
    --sidebar-primary: oklch(0.60 0.13 163);
    --sidebar-primary-foreground: oklch(0.98 0.02 166);
    --sidebar-accent: oklch(0.967 0.003 264.542);
    --sidebar-accent-foreground: oklch(0.21 0.034 264.665);
    --sidebar-border: oklch(0.928 0.006 264.531);
    --sidebar-ring: oklch(0.707 0.022 261.325);
  }

  .dark {
    --background: oklch(0.13 0.028 261.692);
    --foreground: oklch(0.985 0.002 247.839);
    --card: oklch(0.21 0.034 264.665);
    --card-foreground: oklch(0.985 0.002 247.839);
    --popover: oklch(0.21 0.034 264.665);
    --popover-foreground: oklch(0.985 0.002 247.839);
    --primary: oklch(0.70 0.15 162);
    --primary-foreground: oklch(0.26 0.05 173);
    --secondary: oklch(0.274 0.006 286.033);
    --secondary-foreground: oklch(0.985 0 0);
    --muted: oklch(0.278 0.033 256.848);
    --muted-foreground: oklch(0.707 0.022 261.325);
    --accent: oklch(0.278 0.033 256.848);
    --accent-foreground: oklch(0.985 0.002 247.839);
    --destructive: oklch(0.704 0.191 22.216);
    --border: oklch(1 0 0 / 10%);
    --input: oklch(1 0 0 / 15%);
    --ring: oklch(0.551 0.027 264.364);
    --chart-1: oklch(0.85 0.13 165);
    --chart-2: oklch(0.77 0.15 163);
    --chart-3: oklch(0.70 0.15 162);
    --chart-4: oklch(0.60 0.13 163);
    --chart-5: oklch(0.51 0.10 166);
    --sidebar: oklch(0.21 0.034 264.665);
    --sidebar-foreground: oklch(0.985 0.002 247.839);
    --sidebar-primary: oklch(0.77 0.15 163);
    --sidebar-primary-foreground: oklch(0.26 0.05 173);
    --sidebar-accent: oklch(0.278 0.033 256.848);
    --sidebar-accent-foreground: oklch(0.985 0.002 247.839);
    --sidebar-border: oklch(1 0 0 / 10%);
    --sidebar-ring: oklch(0.551 0.027 264.364);
  }
}
```

### HEX Fallback Reference

**Dark mode (default for app):**
- Background: `#0a0a0a` | Foreground: `#fafafa`
- Card/Popover: `#171717`
- Primary (Emerald): ~`#34d399` | Primary foreground: ~`#1a3a2a`
- Secondary: `#262626` | Muted: `#262626` | Muted foreground: `#a1a1a1`
- Accent: `#404040` | Destructive: `#ff6568`
- Border: `rgba(255,255,255,0.1)` | Input: `rgba(255,255,255,0.15)`

**Light mode:**
- Background: `#ffffff` | Foreground: `#0a0a0a`
- Primary (Emerald): ~`#059669` | Secondary: `#f5f5f5` | Border: `#e5e5e5`

### Font Setup

```bash
npm install geist
```

```typescript
// app/layout.tsx
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';

<html className={`${GeistSans.variable} ${GeistMono.variable}`}>
```

```css
--font-sans: var(--font-geist-sans);
--font-mono: var(--font-geist-mono);
```

### Icon Setup

```bash
npm install hugeicons-react
```

```typescript
import { Home01Icon, Settings01Icon, ChartIcon } from 'hugeicons-react';
<Home01Icon size={20} />
```

### Component Styling Rules

- ALL components use Lyra style. Do not mix with default or New York.
- Primary buttons render Emerald green (--primary). This is the main action color.
- Destructive actions use coral red (--destructive).
- Ghost and outline variants use the gray base colors.
- Menu accent is "subtle" — dropdowns and command menus use a subtle hover, not bold.
- Border radius is 0.625rem (10px) everywhere. Don't override per-component.
- Do NOT manually set colors. Use the CSS variable system (bg-primary, text-muted-foreground, etc.).

---

## App vs Marketing: Two Different Designs

**App UI (/app/*)**: Uses the shadcn Lyra + Emerald theme above. Dark mode default. All components from shadcn. This is the product.

**Marketing pages (/, /pricing, /about)**: Free to use a different visual style. Custom Tailwind classes, different colors, different layout. The marketing site sells the product. It doesn't need to match the product UI. Do not apply the emerald theme to marketing pages.

---

## Design System Requirements

### Visual Direction
- The app uses shadcn/ui Lyra style with Emerald theme and Gray base. All CSS variables defined above. Do not create a custom color system.
- Default to dark mode. Support light mode toggle.
- Primary action color: Emerald green (--primary). CTA, active state, accent.
- Destructive color: Coral red (--destructive). Delete, cancel, error.
- Font: Geist Sans + Geist Mono. Not Inter.
- Icons: HugeIcons. Not Lucide.
- Border radius: 0.625rem default via --radius.

### Interaction Patterns (Linear-inspired UX, shadcn Lyra UI)
- Command palette (Cmd+K) using shadcn Command component with emerald accent
- Keyboard shortcuts for all major actions (display shortcut hints in tooltips)
- Smooth page transitions (150-200ms fade/slide)
- Hover states that reveal secondary actions
- Inline editing on click (titles, descriptions, status)
- Drag-and-drop for reordering tasks within views
- Toast notifications using shadcn Sonner (bottom-right, auto-dismiss 3s)
- No loading spinners — skeleton screens and optimistic updates only
- Dropdowns: shadcn DropdownMenu and Select with subtle menu accent
- Dialogs: shadcn Dialog/AlertDialog with card background
- Tables: shadcn Table for list views
- Badges: shadcn Badge for status, priority, phase tags
- Comments: flat list at bottom of task detail. @mention dropdown triggered by `@` key.
- Notifications: bell icon in top bar. Dropdown with unread items. Emerald dot for unread count.
- Member avatars: small avatar stack in top bar showing project members. Use shadcn Avatar with fallback initials.

---

## Core Data Models (Convex Schema)

```
// Projects
projects {
  name: string
  description: string
  slug: string
  status: "active" | "archived" | "completed"
  startDate: string
  endDate: string
  userId: string
  createdAt: number
  updatedAt: number

  // AI generation (see ProductBrainBox_AI_Sprint_Generation.md for full spec)
  aiModel: "claude-sonnet" | "claude-haiku" | "gpt-4o" | "gpt-4o-mini" | null
  generationStatus: "idle" | "generating_structure" | "generating_tasks" | "generating_research" | "complete" | "error"
  generationError: string | null
  generationCompletedAt: number | null
  projectType: string | null
  focusAreas: string[]
  targetAudience: string | null
  knownCompetitors: string | null
  includeResearch: boolean
  sprintDuration: number
}

// API keys for AI generation (user-provided keys, encrypted)
apiKeys {
  userId: string
  provider: "anthropic" | "openai"
  encryptedKey: string
  isValid: boolean
  lastTestedAt: number | null
  createdAt: number
  updatedAt: number
}

// Phases (groups of tasks within a project)
phases {
  projectId: Id<"projects">
  name: string
  description: string
  order: number
  color: string (hex)
  startDay: number
  endDay: number
}

// Tasks
tasks {
  projectId: Id<"projects">
  phaseId: Id<"phases">
  identifier: string (e.g. "AC-001")
  title: string
  description: string (rich markdown — AI-generated guide with: overview, "What to include" checklist, acceptance criteria, references, "Watch out for" pitfalls. Editable by user.)
  deliverable: string
  priority: "urgent" | "high" | "medium" | "low" | "none"
  status: "backlog" | "todo" | "in_progress" | "in_review" | "done" | "cancelled"
  day: number
  estimatedHours: number
  actualHours: number | null
  tools: string[]
  notes: string
  order: number
  dueDate: string | null
  completedAt: number | null
  createdAt: number
  updatedAt: number
}

// Deliverables (trackable outputs)
deliverables {
  projectId: Id<"projects">
  taskId: Id<"tasks"> | null
  phaseId: Id<"phases">
  name: string
  format: string (e.g. "Figma", "Google Docs", "PDF")
  status: "not_started" | "in_progress" | "in_review" | "complete"
  fileUrl: string | null
  assigneeId: string | null (userId — allows collaborators to own specific deliverables)
  dayDue: number
  order: number
}

// Research items (competitor analysis, heuristics, persona data)
research {
  projectId: Id<"projects">
  category: "competitor" | "heuristic" | "persona" | "reference" | "note"
  title: string
  content: string (rich text / markdown)
  score: number | null
  tags: string[]
  order: number
}

// Daily schedule
dailySchedule {
  projectId: Id<"projects">
  day: number
  date: string
  phase: string
  morningBlock: string
  afternoonBlock: string
  deliverables: string
  totalHours: number
}

// Activity log
activity {
  projectId: Id<"projects">
  taskId: Id<"tasks"> | null
  action: string
  details: string
  userId: string
  userName: string
  userAvatarUrl: string | null
  createdAt: number
}

// Project members (collaboration)
projectMembers {
  projectId: Id<"projects">
  userId: string | null (null when invite is pending and user has no account yet)
  email: string
  name: string
  avatarUrl: string | null
  role: "owner" | "collaborator" | "viewer"
  invitedBy: string (userId of the person who sent the invite)
  inviteToken: string (unique token for invite link)
  invitedAt: number
  acceptedAt: number | null
  status: "pending" | "accepted" | "declined"
}

// Comments (on tasks and deliverables)
comments {
  projectId: Id<"projects">
  parentType: "task" | "deliverable"
  parentId: string (the _id of the task or deliverable)
  authorId: string
  authorName: string
  authorAvatarUrl: string | null
  body: string (markdown with @mentions stored as @[Name](userId))
  mentions: string[] (array of userIds mentioned in this comment)
  isEdited: boolean
  createdAt: number
  updatedAt: number
}

// In-app notifications
notifications {
  userId: string (recipient)
  projectId: Id<"projects">
  type: "mention" | "comment" | "status_change" | "deliverable_complete" | "invite"
  title: string
  body: string
  linkType: "task" | "deliverable" | "project" | "invite"
  linkId: string
  isRead: boolean
  createdAt: number
}
```

---

## Pages and Routes

```
/                                  -> Landing page (marketing, own design)
/login                             -> Auth page (Better Auth)
/signup                            -> Registration
/invite/[inviteToken]              -> Accept project invite (auto-redirects after auth)
/app                               -> Main app shell (authenticated)
/app/projects                      -> Project list (includes projects you own + projects you're invited to)
/app/projects/new                  -> Create new project (or from template)
/app/[projectSlug]                 -> Project overview / dashboard
/app/[projectSlug]/tasks           -> Task list (default view, Linear-style)
/app/[projectSlug]/board           -> Kanban board view
/app/[projectSlug]/timeline        -> Timeline / Gantt-lite view
/app/[projectSlug]/deliverables    -> Deliverables checklist
/app/[projectSlug]/research        -> Research hub
/app/[projectSlug]/schedule        -> Daily schedule view
/app/[projectSlug]/settings        -> Project settings (owner only)
/app/[projectSlug]/settings/members -> Project members and invites (owner only)
/app/notifications                 -> Notification center (all projects)
```

---

## Page-by-Page Specifications

### 1. Landing Page ( / )

Marketing page. NOT behind auth. Own visual design (not the emerald theme). Sells ProductBrainBox to product designers.

**Sections:**
- Hero: "Your entire design project. One workspace." + subheadline about 360 approach + CTA + dark app screenshot
- Problem: "You plan in Notion, track in spreadsheets, store research in random docs, and lose half your deliverables. ProductBrainBox puts your entire design project in one place."
- Feature grid (6 features with HugeIcons): Sprint Planning, Deliverables Tracking, Research Hub, Daily Schedule, Timeline View, Design Handoff
- App screenshot walkthrough showing tasks, board, deliverables views
- "Built for designers who ship" — callout about being made by a product designer, for product designers
- Pricing placeholder (Free, Pro)
- Footer: productbrainbox.ai links

**Tone:** Direct, sharp, confident. Written by a designer for designers. No corporate speak. No "leverage" or "empower" or "streamline." Say what it does plainly.

### 2. App Shell ( /app )

Linear-inspired layout using shadcn Sidebar component:

- **Left sidebar** (collapsible, 240px):
  - ProductBrainBox logo + workspace name at top
  - Navigation: Projects, Settings
  - Under each project: Tasks, Board, Timeline, Deliverables, Research, Schedule
  - Theme toggle at bottom
  - Collapse to icons on narrow screens
  - Uses --sidebar CSS variables for colors

- **Main content area**: Full width minus sidebar. Top bar with breadcrumbs, view toggle buttons, action buttons (filter, sort, new task)

- **Top bar additions**:
  - Notification bell icon (top right) with unread count badge. Click opens notification dropdown.
  - Project member avatars (small avatar stack showing who has access to current project). Owner shown first.

- **Command Palette** (Cmd+K): Search tasks, deliverables, projects. Quick actions: create task, change status, switch view, switch project. Uses shadcn Command component.

### 3. Project Dashboard ( /app/[projectSlug] )

Overview showing project health at a glance.

**Components:**
- Project title, description, date range, overall progress bar
- Phase progress cards: each phase as a card showing completion (e.g. "Research & Audit: 4/4 done")
- Stats row: total tasks, completed, hours estimated vs actual, deliverables completed
- Recent activity feed (last 10 actions)
- Upcoming tasks (next 3 days)
- Quick actions: "Add Task", "View Board", "Export Report"

### 4. Tasks View ( /app/[projectSlug]/tasks )

Primary view. Linear-style issue list.

**Layout:**
- Group by: Phase (default), Day, Priority, Status
- Sort by: Manual order, Priority, Day, Status
- Filter by: Status, Priority, Phase, Day range
- Each row: identifier badge, title (inline editable), phase tag, priority icon, status dropdown, estimated hours
- Click row opens detail panel (slide-in from right)
- Bulk actions: select multiple, batch update
- Keyboard: j/k move, enter open, x select, s cycle status, 1-4 priority, c create

**Task Detail Panel (slide-over):**
- Title (editable by owner), status selector (owner only), priority selector (owner only), phase, day/due date
- Estimated hours + actual hours
- Deliverable field, tools/resources tags
- Notes (markdown, owner editable), activity log
- Subtask checklist (simple checkboxes, owner only)
- Created/updated timestamps
- **Comments section** (bottom of panel):
  - Flat comment list (not threaded), newest at bottom
  - Each comment: author avatar, name, timestamp, markdown body, edit/delete (own comments only)
  - Comment input with markdown support
  - @mention: type `@` to trigger dropdown of project members. Select to insert `@[Name](userId)`. Render as styled mention chips.
  - Posting a comment with @mentions creates notifications for mentioned users
  - Collaborators and owners can comment. Viewers cannot.
  - Comment count shown on task row in list/board views

### 5. Board View ( /app/[projectSlug]/board )

Kanban grouped by status.

**Columns:** Backlog, To Do, In Progress, In Review, Done
- Cards: identifier, title, priority dot, phase tag, hours
- Drag and drop between columns
- Column count headers, "+ Add task" at bottom
- Same filter bar as task list

### 6. Timeline View ( /app/[projectSlug]/timeline )

Gantt-lite horizontal timeline.

- X-axis: Days 1-14. Y-axis: Tasks grouped by phase.
- Horizontal bars per task, color-coded by phase
- Click bar opens task detail
- Today marker, phase labels on left
- Simple — not a full Gantt. A visual schedule.

### 7. Deliverables View ( /app/[projectSlug]/deliverables )

Checklist of all project outputs.

- Group by category (Research, Brand, Design System, Website, Product, Prototypes, Handoff, Comms, Final QA)
- Each row: checkbox, name, format badge, day due, assignee avatar, status dropdown, link field
- Progress bar per category + overall percentage
- Filter: all / incomplete / complete / assigned to me
- Export as markdown
- Collaborators can check off and add links to deliverables assigned to them. Cannot modify unassigned deliverables.

### 8. Research Hub ( /app/[projectSlug]/research )

Central research workspace.

**Tabs:**
- **Competitors**: Card grid. Each card: name, key observations, strengths, weaknesses. Editable inline.
- **Personas**: 3-column layout. Fields: name, role, company size, goals, pain points, tech comfort, decision factors, success metrics.
- **Heuristics**: Table with Nielsen's 10. Columns: name, what to check, score (1-5), notes. Auto-average.
- **References**: Bookmark list. Category tag, name, URL, description. Sortable/filterable.
- **Notes**: Markdown notepad for freeform research.

### 9. Daily Schedule ( /app/[projectSlug]/schedule )

Day-by-day sprint view.

- Vertical timeline of day cards
- Each card: day number, date, phase badge, morning block, afternoon block, deliverables, total hours
- Current day highlighted
- Expandable/collapsible cards
- Links to related tasks per day
- Week separators

---

## Preloaded Seed Data

Ship with a complete "AutoCrew" project demonstrating all features. All 52 tasks, 50 deliverables, 14 phases, 14 daily schedule entries, 41 research items. Full seed data is defined in the `convex/seed.ts` file (provided separately).

---

## Key Features

### 1. Project Templates
- Create from scratch or from templates
- AutoCrew seed data = default "Product Design Sprint" template
- Save any project as template, load into new projects
- Future: "Brand Identity Sprint", "Design System Build", "Website Redesign"

### 2. Task Management (Linear-style)
- List, Board, and Timeline views
- Inline editing, keyboard shortcuts, bulk operations
- Task detail slide-over panel
- Grouping, sorting, filtering

### 3. Sprint Progress Tracking
- Overall progress percentage
- Phase-level progress bars
- Hours estimated vs actual
- Deliverables completion rate

### 4. Deliverables Tracker
- Grouped checklist with status tracking
- Link field for file URLs (Figma, Drive, etc.)
- Progress bars per category and overall
- Markdown export

### 5. Research Hub
- Competitor analysis cards
- Persona builder
- Heuristic evaluation scorecard
- Reference bookmarks
- Freeform notes

### 6. Daily Schedule
- Day-by-day sprint view
- Morning/afternoon blocks
- Task links per day, current day highlight

### 7. Command Palette (Cmd+K)
- Search tasks by title or identifier
- Search deliverables
- Quick actions: create, change view, switch project
- Keyboard-first

### 8. Activity Feed
- Log all state changes (include userName and avatar on each entry)
- Show on dashboard and task detail
- Timestamp + action + who did it

### 9. Project Collaboration

**Roles:**

| Action | Owner | Collaborator | Viewer |
|---|---|---|---|
| View project/tasks/deliverables/research/schedule | Yes | Yes | Yes |
| Create/edit/delete tasks | Yes | No | No |
| Create/edit/delete phases | Yes | No | No |
| Change task status | Yes | No | No |
| Comment on tasks/deliverables | Yes | Yes | No |
| @mention project members | Yes | Yes | No |
| Check off assigned deliverables | Yes | Own only | No |
| Add links to assigned deliverables | Yes | Own only | No |
| Invite/remove members | Yes | No | No |
| Edit project settings | Yes | No | No |
| View comments | Yes | Yes | Yes |
| View activity feed | Yes | Yes | Yes |

**Invite Flow (v1 — link-based, no email sending):**

1. Owner opens Project Settings > Members
2. Clicks "Invite Member", enters email, selects role (collaborator or viewer)
3. System creates a `projectMembers` record with status "pending" and a unique `inviteToken`
4. Owner copies the invite link: `productbrainbox.ai/invite/[inviteToken]`
5. Owner shares the link directly (Slack, email, etc.)
6. Recipient clicks link. If they have an account, they sign in and get added. If no account, they sign up first, then get added.
7. Project appears in their project list with a role badge (Collaborator/Viewer)

**Invite Link Page ( /invite/[inviteToken] ):**
- Shows project name, who invited you, your role
- "Accept Invite" button (requires auth — redirect to login/signup if not authenticated)
- "Decline" link
- If token is invalid or expired, show error state

**Project Settings > Members Page ( /app/[projectSlug]/settings/members ):**
- Owner only. Collaborators and viewers cannot access this page.
- List of all members: avatar, name, email, role badge, status (pending/accepted)
- "Invite Member" button opens dialog: email input + role selector (collaborator/viewer)
- Copy invite link button next to pending invites
- Remove member button (with confirmation dialog)
- Change role dropdown (collaborator <> viewer)
- Owner cannot remove themselves

**Authorization (Convex backend):**

Create `convex/lib/permissions.ts` with a shared `checkAccess` function:

```typescript
async function checkAccess(
  ctx: QueryCtx | MutationCtx,
  projectId: Id<"projects">,
  userId: string,
  minimumRole: "viewer" | "collaborator" | "owner"
): Promise<{ role: string; memberId: Id<"projectMembers"> }>
```

Call this at the top of every Convex query and mutation that touches project data. If the user lacks the required role, throw an error. The frontend hides UI elements the user can't use (no edit buttons for viewers, no settings link for collaborators), but the real enforcement is always server-side in Convex.

Role hierarchy: owner > collaborator > viewer. A check for "collaborator" also passes for "owner".

**Comments System:**

- Flat list (not threaded). Newest at bottom. Like Linear.
- Markdown support: bold, italic, code, links. Use a simple markdown renderer.
- @mentions: type `@` in comment input to trigger a dropdown of project members. Selecting inserts `@[Name](userId)` into the body text. Render as styled emerald-tinted chips.
- Authors can edit and delete their own comments.
- Creating a comment with @mentions triggers notification creation in the same Convex mutation.
- Comments appear on: task detail slide-over (primary), deliverable detail (if you add one later).
- Comment count badge shown on task rows in list and board views.

**In-App Notifications:**

- Bell icon in the top bar with unread count badge (emerald dot)
- Click opens a dropdown panel with recent notifications
- Each notification: icon, title, body preview, timestamp, unread indicator
- Click a notification to navigate to the relevant task/deliverable
- "Mark all as read" button at top of dropdown
- `/app/notifications` page for full notification history

**Notification triggers (created server-side in Convex mutations):**
- Someone @mentions you in a comment
- A new comment is posted on a task you previously commented on
- A deliverable assigned to you changes status
- You receive a project invite

**What NOT to build for collaboration in v1:**
- No email notifications (in-app only)
- No real-time presence indicators (who's online)
- No threaded/nested comments
- No reactions on comments
- No file attachments on comments
- No task assignment (only deliverable assignment)

---

## Component Architecture

```
components/
  layout/
    AppShell.tsx          -- Main authenticated layout with sidebar
    Sidebar.tsx           -- Collapsible navigation (shadcn Sidebar)
    TopBar.tsx            -- Breadcrumbs, view toggles, actions, notification bell, member avatars
    CommandPalette.tsx    -- Cmd+K search and actions (shadcn Command)

  tasks/
    TaskList.tsx          -- Grouped list view (shadcn Table)
    TaskRow.tsx           -- Single row with inline editing + comment count badge
    TaskDetail.tsx        -- Slide-over detail panel (shadcn Sheet)
    TaskBoard.tsx         -- Kanban board
    TaskBoardColumn.tsx   -- Single kanban column
    TaskBoardCard.tsx     -- Kanban card (shadcn Card) + comment count badge
    TaskTimeline.tsx      -- Horizontal timeline view
    TaskTimelineBar.tsx   -- Single task bar
    TaskFilters.tsx       -- Filter/sort controls (shadcn Select, DropdownMenu)
    TaskCreateDialog.tsx  -- New task (shadcn Dialog)

  comments/
    CommentList.tsx       -- Flat list of comments for a task/deliverable
    CommentItem.tsx       -- Single comment (avatar, name, timestamp, body, edit/delete)
    CommentInput.tsx      -- Markdown input with @mention dropdown
    MentionDropdown.tsx   -- @mention autocomplete (project members)

  collaboration/
    InviteDialog.tsx      -- Invite member dialog (email + role selector)
    MemberList.tsx        -- List of project members with role badges
    MemberRow.tsx         -- Single member row (avatar, name, role, actions)
    InviteAcceptPage.tsx  -- /invite/[token] accept/decline page
    AvatarStack.tsx       -- Overlapping member avatars for top bar
    RoleBadge.tsx         -- Owner/Collaborator/Viewer badge

  notifications/
    NotificationBell.tsx  -- Bell icon with unread count badge
    NotificationDropdown.tsx -- Dropdown panel of recent notifications
    NotificationItem.tsx  -- Single notification row
    NotificationCenter.tsx -- Full /app/notifications page

  deliverables/
    DeliverableList.tsx   -- Grouped checklist
    DeliverableRow.tsx    -- Single deliverable with checkbox, assignee avatar (shadcn Checkbox)
    DeliverableProgress.tsx -- Category progress bars

  research/
    CompetitorCard.tsx    -- Competitor analysis card
    PersonaCard.tsx       -- Persona builder card
    HeuristicTable.tsx    -- Heuristic evaluation table
    ReferenceList.tsx     -- Bookmark-style reference list
    ResearchNotes.tsx     -- Markdown notepad

  project/
    CreateProjectDialog.tsx   -- Main create dialog with quick/full modes
    ProjectTypeSelector.tsx   -- Grid of project type cards
    FocusAreaChips.tsx        -- Multi-select chip picker for focus areas
    ModelSelector.tsx         -- AI model dropdown (Claude/OpenAI)
    GenerationProgress.tsx    -- Real-time progress indicator during AI generation
    RegenerateButton.tsx      -- Context-aware regenerate with confirmation dialog

  schedule/
    DayCard.tsx           -- Single day schedule card
    ScheduleTimeline.tsx  -- Full schedule view

  dashboard/
    ProjectStats.tsx      -- KPI stat cards
    PhaseProgress.tsx     -- Phase completion cards
    ActivityFeed.tsx      -- Recent activity list (with author names + avatars)
    UpcomingTasks.tsx     -- Next tasks due

  shared/
    StatusBadge.tsx       -- Status indicator (shadcn Badge)
    PriorityIcon.tsx      -- Priority indicator (HugeIcons)
    PhaseTag.tsx          -- Phase color tag (shadcn Badge)
    InlineEdit.tsx        -- Click-to-edit text field
    EmptyState.tsx        -- Empty state with CTA
    ProgressBar.tsx       -- Thin progress bar
    KeyboardShortcut.tsx  -- Shortcut hint badge
    UserAvatar.tsx        -- Consistent avatar component (image with fallback initials)
```

---

## Authentication (Better Auth)

- Email + password registration
- Google OAuth
- Magic link (optional)
- Session management
- Protected routes (all /app/* require auth)
- User profile: name, email, avatar
- Store userId on all records for data ownership
- Invite token handling: `/invite/[token]` route checks auth state, redirects to login/signup if needed, then processes the invite acceptance
- After signup via invite link, auto-accept the pending invite and redirect to the project

---

## Code Conventions

### File Structure
```
app/
  (auth)/               # Login, signup
  invite/[token]/       # Invite acceptance page (public, redirects to auth if needed)
  (app)/                # Authenticated app routes
    layout.tsx          # App shell with sidebar
    notifications/      # Notification center
    [projectSlug]/      # Project-specific pages
      settings/members/ # Project members management (owner only)
components/             # Reusable components (by domain)
  comments/             # CommentList, CommentInput, MentionDropdown
  collaboration/        # InviteDialog, MemberList, AvatarStack, RoleBadge
  notifications/        # NotificationBell, NotificationDropdown
convex/                 # Convex backend
  lib/                  # Shared utilities (permissions.ts)
lib/                    # Frontend utilities, helpers, constants
hooks/                  # Custom React hooks
styles/                 # Global styles
```

**Note:** No `(marketing)` route group - the marketing site is in a separate repository.

### Naming
- Components: PascalCase (`TaskRow.tsx`)
- Hooks: camelCase with `use` prefix (`useTaskFilters.ts`)
- Convex functions: camelCase (`tasks.ts` > `getByProject`, `updateStatus`)
- CSS: Tailwind utilities only. No custom CSS files except globals.
- Files: kebab-case for non-component files (`seed-data.ts`)

### Component Rules
- `"use client"` only when the component needs interactivity
- Server components as default
- Extract hooks into `/hooks` when reused across 2+ components
- Every list component must handle empty state
- All interactive elements keyboard accessible
- Never use `any`. Define interfaces for all props and data.
- Icons from `hugeicons-react`, not `lucide-react`

### Convex Rules
- Schema in `convex/schema.ts`
- One file per table: `convex/tasks.ts`, `convex/projects.ts`, `convex/comments.ts`, etc.
- `query` for reads, `mutation` for writes, `action` for external calls
- Every mutation returns the created/updated record ID
- Seed data in `convex/seed.ts` as an action
- Index frequently queried fields (projectId, phaseId, status, userId)
- **Authorization**: Every query and mutation that touches project data must call `checkAccess` from `convex/lib/permissions.ts`. Frontend guards hide UI, but enforcement is always server-side.
- Role hierarchy: owner > collaborator > viewer. A check for "collaborator" also passes for "owner".
- Comments and notifications are created in the same mutation (e.g. creating a comment with @mentions also creates notification records in one transaction)

### Animation Rules
- Page transitions: 150ms fade (Framer Motion AnimatePresence)
- Slide-over panels: 200ms slide from right
- Hover reveals: 100ms opacity (CSS only)
- Status changes: 150ms color transition
- No bounce, spring, or elastic. Linear-crisp.
- Loading: skeleton screens, never spinners

### Keyboard Shortcuts
Implement globally via `useKeyboardShortcuts` hook:
- `Cmd+K` > Command palette
- `j` / `k` > Navigate up/down
- `Enter` > Open selected task
- `Escape` > Close panel/modal/palette
- `x` > Toggle selection
- `1-4` > Set priority
- `s` > Cycle status
- `c` > Create new task
- `b` > Board view
- `l` > List view
- `t` > Timeline view
- Do NOT capture when user is in input/textarea

---

## Non-Functional Requirements

- **Performance**: Pages load under 200ms. Convex real-time subscriptions, not polling. Optimistic updates on all mutations.
- **Responsive**: Desktop-first, usable on tablet. Sidebar collapses on smaller screens. Mobile is view-only for v1.
- **Accessibility**: All elements keyboard accessible. Focus management on modals/slide-overs. ARIA labels on icon buttons. Color never the only indicator.
- **SEO**: Landing page server-rendered. App pages don't need SEO.
- **Error handling**: Toast notifications via Sonner. Never show raw errors. Graceful fallbacks.

---

## What NOT to Build (v1 Scope)

- No real-time multiplayer editing (simultaneous editing of the same field)
- No file upload / storage (just URL links)
- No email notifications (in-app notifications only for v1)
- No mobile-native features
- No billing / payments
- No AI chat / conversational editing of plans (AI generates structured sprint plans only — see AI Sprint Generation doc)
- No integrations (no Figma plugin, no Slack, no API)
- No threaded comments (flat comment list only, like Linear)

---

## Build Order

1. **Project setup**: Next.js, Convex, Tailwind, shadcn (Lyra/Emerald), Better Auth, Geist font, HugeIcons
2. **Auth flow**: Login, signup, session management, protected routes
3. **Convex schema + seed data**: Define all tables (including projectMembers, comments, notifications, apiKeys), write seed script with AutoCrew data
4. **App shell**: Sidebar, top bar, routing, dark mode with emerald theme applied
5. **Task list view**: The core feature. Spend the most time here.
6. **Task detail panel**: Slide-over with all fields
7. **Comments on tasks**: Comment list, comment input, @mention dropdown, comment count badges
8. **Authorization layer**: `checkAccess` utility, add permission checks to all existing Convex functions
9. **Invite flow**: Project settings > members page, invite dialog, invite link page (/invite/[token])
10. **Notifications**: Bell icon, dropdown, notification creation on mentions/comments/invites
11. **AI Sprint Generation — LLM client**: llmClient.ts with Claude and OpenAI support, API key management in Settings
12. **AI Sprint Generation — Prompt builder + parser**: promptBuilder.ts, parseResponse.ts with validation
13. **AI Sprint Generation — Phase 1**: generateStructure.ts (phases + daily schedule)
14. **AI Sprint Generation — Phase 2**: generateTasks.ts (tasks + deliverables)
15. **AI Sprint Generation — Phase 3**: generateResearch.ts (research brief)
16. **Create Project dialog**: Form UI with quick/full modes, model selector, generation progress
17. **Regenerate actions**: Partial regeneration for research, phase tasks, schedule
18. **Board view**: Kanban with drag-and-drop
19. **Project dashboard**: Stats, progress, activity feed (with author info)
20. **Deliverables view**: Checklist with progress + assignee + collaborator permissions
21. **Schedule view**: Day cards
22. **Research hub**: All tabs
23. **Timeline view**: Horizontal bars
24. **Command palette**: Search + quick actions
25. **Landing page**: Marketing site (own design, not emerald theme)
26. **Polish**: Animations, keyboard shortcuts, empty states, error states

---

## Quality Checklist

- [ ] Data loads from Convex (no hardcoded mocks)
- [ ] Mutations use optimistic updates
- [ ] Empty state handled
- [ ] Error state handled (Sonner toast)
- [ ] Keyboard navigation works
- [ ] Dark mode uses exact OKLCH emerald/gray variables
- [ ] Light mode uses exact OKLCH light variables
- [ ] Icons from HugeIcons, not Lucide
- [ ] Font is Geist, not Inter
- [ ] No TypeScript errors
- [ ] No `any` types
- [ ] Mobile doesn't break
- [ ] shadcn components use Lyra style
- [ ] All Convex functions that touch project data call `checkAccess`
- [ ] Collaborators cannot edit tasks/phases/settings (server-side enforced)
- [ ] Viewers cannot comment or edit anything (server-side enforced)
- [ ] UI hides actions the current user's role cannot perform

## Things to Avoid

- No `console.log` in production code
- No inline styles. Tailwind only.
- No `useEffect` for data fetching (use Convex `useQuery`)
- No REST API routes. Convex only.
- No localStorage for app state. Convex is truth.
- No placeholder text. Use real seed data copy.
- No loading spinners. Skeleton screens only.
- No default shadcn styling. Lyra + Emerald only.
- No Lucide icons. HugeIcons only.
- No Inter font. Geist only.
- No manual color values. CSS variables only.
- No scope creep. Build what's in the prompt.
- No frontend-only permission checks. All authorization goes through `checkAccess` in Convex.
- No threaded comments. Flat list only.
- No email sending for invites. Link-based sharing only for v1.

## Seed Data

`convex/seed.ts` should:
1. Check if data exists (idempotent)
2. Create the AutoCrew project
3. Create 14 phases
4. Create 52 tasks with correct phase references
5. Create 50 deliverables
6. Create 14 daily schedule entries
7. Create research entries (6 competitors, 10 heuristics, 3 personas, 22 references)

Run: `npx convex run seed:seedDatabase`

---

## Final Notes for Claude Code

- Read the CLAUDE.md file in the project root before starting any work. It contains code conventions, quality checklists, and things to avoid.
- The app name is **ProductBrainBox**. Use this in all UI text, meta tags, page titles, and branding. The domain is **productbrainbox.ai**.
- Prioritize working software over perfect code. Ship each feature end-to-end before moving to the next.
- Use shadcn Lyra components with the emerald theme. Do not use default shadcn styling. Do not use New York style.
- Use HugeIcons for all icons. Do not use Lucide.
- Use Geist font. Do not use Inter.
- Every Convex mutation should use optimistic updates.
- Every Convex query and mutation that touches project data must call `checkAccess` to verify the user's role. Frontend guards (hiding buttons) are for UX, not security. Enforcement is server-side.
- Use Framer Motion sparingly — page transitions, slide-overs, subtle hovers only. No bouncy animations.
- Seed data is in `convex/seed.ts`. Run with `npx convex run seed:seedDatabase`. It's idempotent.
- The marketing landing page has its own design. Do not apply the emerald theme to it.
- Comments are flat (not threaded). @mentions store userId references. Notification creation happens inside the same Convex mutation as the comment creation.
