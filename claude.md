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

- **Framework**: Next.js 16 (App Router, server components by default, client components only when needed)
- **React**: 19
- **Database**: Convex (real-time backend, no REST APIs, no polling)
- **Auth**: `@convex-dev/auth` with Password + Google OAuth (NOT Better Auth)
- **UI Components**: shadcn/ui (Radix Lyra style, Emerald theme, Gray base)
- **Styling**: Tailwind CSS v4
- **Icons**: HugeIcons via `@hugeicons/react` + `@hugeicons/core-free-icons` (NOT Lucide)
- **Font**: Geist Sans + Geist Mono via `next/font/google` (NOT Inter)
- **Animations**: Framer Motion (subtle, Linear-style transitions — use sparingly)
- **Toast**: Sonner (bottom-right, 3s auto-dismiss)
- **Markdown**: react-markdown + remark-gfm
- **Dates**: date-fns
- **AI SDKs**: `@anthropic-ai/sdk` (Claude), `openai` (GPT)
- **Email**: Resend (transactional emails for invites, activity)
- **Validation**: Zod (used in AI response parsing)
- **Deployment**: Vercel

---

## shadcn/ui Configuration

### CRITICAL: The app UI must follow this exact shadcn preset

The product UI (everything behind auth at /app/*) follows this shadcn preset exactly. Do not deviate.

Reference URL:
https://ui.shadcn.com/create?base=radix&style=lyra&baseColor=gray&theme=emerald&iconLibrary=hugeicons&font=geist&menuAccent=subtle&menuColor=default&radius=default

```
Base:         Radix UI
Style:        Radix Lyra (style key: "radix-lyra" in components.json)
Base Color:   Gray
Theme:        Emerald
Icon Library: HugeIcons
Font:         Geist
Radius:       Default (0.625rem)
Menu Color:   Default
Menu Accent:  Subtle
```

### components.json (actual config)

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "radix-lyra",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "app/globals.css",
    "baseColor": "gray",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "hugeicons",
  "menuColor": "default",
  "menuAccent": "subtle",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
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

### Font Setup (actual implementation)

Fonts are loaded via `next/font/google` in `app/layout.tsx`:

```typescript
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Applied on <body>:
<body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
```

CSS variables in `globals.css`:
```css
--font-sans: var(--font-geist-sans);
--font-mono: var(--font-geist-mono);
```

### Icon Setup (actual implementation)

Two packages installed:
```bash
npm install @hugeicons/react @hugeicons/core-free-icons
```

Import pattern:
```typescript
import { HugeiconsIcon } from "@hugeicons/react";
import { Notification03Icon, Add01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";

// Usage:
<HugeiconsIcon icon={Notification03Icon} size={20} />
```

**CRITICAL: Never import from `lucide-react`. It is not installed. Use only HugeIcons.**

### Installed shadcn/ui Components (33)

accordion, alert-dialog, avatar, badge, breadcrumb, button, calendar, card, checkbox, collapsible, combobox, command, dialog, dropdown-menu, field, input-group, input, label, navigation-menu, popover, progress, scroll-area, select, separator, sheet, sidebar, skeleton, sonner, switch, table, tabs, textarea, tooltip

To add new components: `npx shadcn@latest add <component-name>`

### Component Styling Rules

- ALL components use Radix Lyra style. Do not mix with default or New York.
- Primary buttons render Emerald green (--primary). This is the main action color.
- Destructive actions use coral red (--destructive).
- Ghost and outline variants use the gray base colors.
- Menu accent is "subtle" — dropdowns and command menus use a subtle hover, not bold.
- Border radius is 0.625rem (10px) everywhere. Don't override per-component.
- Do NOT manually set colors. Use the CSS variable system (bg-primary, text-muted-foreground, etc.).

---

## App vs Marketing: Two Different Designs

**App UI (/app/*)**: Uses the shadcn Radix Lyra + Emerald theme above. Dark mode default. All components from shadcn. This is the product.

**Marketing pages**: Built in a separate repository. Not in this codebase. The root `/` route redirects to `/login`.

---

## Design System Requirements

### Visual Direction
- The app uses shadcn/ui Radix Lyra style with Emerald theme and Gray base. All CSS variables defined above. Do not create a custom color system.
- Default to dark mode. Support light mode toggle via `next-themes`.
- Primary action color: Emerald green (--primary). CTA, active state, accent.
- Destructive color: Coral red (--destructive). Delete, cancel, error.
- Font: Geist Sans + Geist Mono. Not Inter.
- Icons: HugeIcons (`@hugeicons/react` + `@hugeicons/core-free-icons`). Not Lucide.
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

## Authentication (`@convex-dev/auth`)

**CRITICAL: This project uses `@convex-dev/auth`, NOT Better Auth.**

### Providers
- **Password**: Email + password registration/login
- **Google OAuth**: Via `@auth/core/providers/google`

### Architecture
- Auth is handled entirely through Convex HTTP routes — no Next.js middleware needed
- `convex/auth.ts`: Main auth config with `convexAuth()`, defines providers and callbacks
- `convex/auth.config.ts`: Provider configuration
- `convex/http.ts`: HTTP router that registers auth routes via `auth.addHttpRoutes(http)`

### Key Patterns

**Frontend auth hook** (`hooks/use-auth.ts`):
```typescript
import { useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";

export function useAuth() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { signIn, signOut } = useAuthActions();
  return { isLoading, isAuthenticated, signIn, signOut };
}
```

**Getting userId in Convex functions**:
```typescript
import { extractUserId } from "./lib/permissions";

// In any query/mutation:
const identity = await ctx.auth.getUserIdentity();
if (!identity) throw new Error("Unauthorized");
const userId = extractUserId(identity.subject);
// identity.subject is "userId|sessionId" — extractUserId splits on "|"
```

**Auth callbacks** (`convex/auth.ts`):
- `createOrUpdateUser`: Normalizes email to lowercase, creates/updates user
- Auto-links first user to seeded "AutoCrew" project (transfers ownership from seed-user-001)
- Links new users to pending project invites by matching email

### Protected Routes
- All `/app/*` routes require authentication
- Auth layout at `app/(auth)/layout.tsx` handles login/signup
- No middleware.ts — auth state checked client-side via `useConvexAuth()`
- Invite route `/invite/[inviteToken]` is public but redirects to auth if not logged in

---

## Core Data Models (Convex Schema)

All fields marked optional use `v.optional()` for backward compatibility.

```
// Users (extends authTables)
users {
  name: optional string
  image: optional string
  email: optional string
  emailVerificationTime: optional number
  phone: optional string
  phoneVerificationTime: optional number
  isAnonymous: optional boolean
  pictureUrl: optional string      // Custom field
  // Indexed by: email
}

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

  // AI generation fields (all optional for backward compatibility)
  aiModel: optional string         // "claude-sonnet" | "claude-haiku" | "gpt-4o" | "gpt-4o-mini"
  generationStatus: optional string // "idle" | "generating_structure" | "generating_tasks" | "generating_research" | "complete" | "error"
  generationError: optional string
  generationPhases: optional object {    // Per-phase tracking
    structure: { status: string, error?: string }
    tasks: { status: string, error?: string }
    research: { status: string, error?: string }
  }
  generationCompletedAt: optional number

  // Project creation input (stored for regeneration)
  projectType: optional string
  focusAreas: optional string[]
  targetAudience: optional string
  knownCompetitors: optional string
  includeResearch: optional boolean
  sprintDuration: optional number
  // Indexed by: slug, userId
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
  // Indexed by: projectId
}

// Tasks
tasks {
  projectId: Id<"projects">
  phaseId: Id<"phases">
  identifier: string (e.g. "AC-001")
  title: string
  description: string (rich markdown)
  deliverable: string
  priority: "urgent" | "high" | "medium" | "low" | "none"
  status: "backlog" | "todo" | "in_progress" | "in_review" | "done" | "cancelled"
  day: number
  estimatedHours: number
  actualHours: optional number
  tools: string[]
  notes: string
  order: number
  dueDate: optional string
  completedAt: optional number
  createdAt: number
  updatedAt: number
  // Indexed by: projectId, phaseId, status, (projectId, status)
}

// Deliverables (trackable outputs)
deliverables {
  projectId: Id<"projects">
  taskId: optional Id<"tasks">
  phaseId: Id<"phases">
  name: string
  format: string (e.g. "Figma", "Google Docs", "PDF")
  status: "not_started" | "in_progress" | "in_review" | "complete"
  fileUrl: optional string
  assigneeId: optional string
  dayDue: number
  order: number
  // Indexed by: projectId, phaseId, taskId
}

// Research items
research {
  projectId: Id<"projects">
  category: "competitor" | "heuristic" | "persona" | "reference" | "note"
  title: string
  content: string (rich text / markdown)
  score: optional number
  tags: string[]
  order: number
  // Indexed by: projectId, (projectId, category)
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
  // Indexed by: projectId
}

// Activity log
activity {
  projectId: Id<"projects">
  taskId: optional Id<"tasks">
  action: string
  details: string
  userId: string
  userName: string
  userAvatarUrl: optional string
  createdAt: number
  // Indexed by: projectId, (projectId, createdAt)
}

// Project members (collaboration)
projectMembers {
  projectId: Id<"projects">
  userId: optional string (null when invite pending)
  email: string
  name: string
  avatarUrl: optional string
  role: "owner" | "collaborator" | "viewer"
  invitedBy: string
  inviterName: optional string
  inviteToken: string
  invitedAt: number
  acceptedAt: optional number
  status: "pending" | "accepted" | "declined"
  // Indexed by: projectId, userId, inviteToken, email
}

// Comments
comments {
  projectId: Id<"projects">
  parentType: "task" | "deliverable"
  parentId: string
  authorId: string
  authorName: string
  authorAvatarUrl: optional string
  body: string (markdown with @mentions as @[Name](userId))
  mentions: string[]
  isEdited: boolean
  createdAt: number
  updatedAt: number
  // Indexed by: parentId, projectId
}

// Email preferences
emailPreferences {
  userId: string
  projectId: optional Id<"projects">
  inviteEmails: boolean
  activityEmails: boolean
  // Indexed by: userId, (userId, projectId)
}

// In-app notifications
notifications {
  userId: string
  projectId: Id<"projects">
  type: "mention" | "comment" | "status_change" | "deliverable_complete" | "invite"
  title: string
  body: string
  linkType: "task" | "deliverable" | "project" | "invite"
  linkId: string
  isRead: boolean
  createdAt: number
  // Indexed by: userId, (userId, isRead)
}
```

**Note:** There is no `apiKeys` table. AI API keys are stored as Convex environment variables (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`), not per-user.

---

## AI Sprint Plan Generation

### Architecture

3-phase pipeline chained via `ctx.scheduler.runAfter`. All files in `convex/ai/`.

**Pipeline flow:**
```
projects.create (mutation)
  → ctx.scheduler.runAfter(0, orchestrator.startGeneration)
    → Phase 1: generateStructure.generate (phases + daily schedule)
      → saveGenerated.saveStructure (mutation)
        → ctx.scheduler.runAfter(0, generateTasks.generate)
          → Phase 2: generateTasks.generate (tasks + deliverables per phase)
            → saveGenerated.saveTasks (mutation)
              → ctx.scheduler.runAfter(0, generateResearch.generate)
                → Phase 3: generateResearch.generate (research brief)
                  → saveGenerated.saveResearch (mutation)
```

### Files

| File | Purpose |
|---|---|
| `orchestrator.ts` | Entry point `internalAction`. Validates env API keys, kicks off Phase 1 |
| `generateStructure.ts` | Phase 1 `internalAction`. Generates phases + daily schedule |
| `generateTasks.ts` | Phase 2 `internalAction`. Generates tasks + deliverables per phase |
| `generateResearch.ts` | Phase 3 `internalAction`. Generates competitor/persona/reference research |
| `enhanceDescription.ts` | Public `action`. Enhances project description via AI (used in create dialog) |
| `llmClient.ts` | `callLLM` function. Supports Anthropic + OpenAI. Uses env var API keys |
| `promptBuilder.ts` | System prompts for each phase: `buildStructurePrompt`, `buildTasksPrompt`, `buildResearchPrompt` |
| `parseResponse.ts` | Zod-validated parsers: `parseStructureResponse`, `parseTasksResponse`, `parseResearchResponse` |
| `saveGenerated.ts` | 4 `internalMutation`s: `updateStatus`, `saveStructure`, `saveTasks`, `saveResearch` |
| `queries.ts` | 3 `internalQuery`s: `getProject`, `getPhase`, `getPhasesByProject` (bypass auth) |
| `types.ts` | TypeScript types + `getProvider`, `getModelId` helpers |

### Key Patterns
- `"use node"` directive at top of files that call external APIs (orchestrator, generate*, enhanceDescription, llmClient)
- All generation actions/mutations use `internalAction`/`internalMutation` (bypass auth when called from scheduler)
- Scheduler chain: mutation saves data → schedules next action → repeat
- Per-phase status tracking via `generationPhases` field on projects table
- API keys are Convex env vars: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`
- Zod validates all LLM responses before saving to DB
- Seed data (`convex/seed.ts`) is the gold standard data shape for AI output

---

## Pages and Routes

```
/                                  -> Redirects to /login (marketing in separate repo)
/login                             -> Email/password + Google OAuth
/signup                            -> Registration
/invite/[inviteToken]              -> Accept project invite (public, redirects to auth if needed)

/app                               -> Main app shell (authenticated)
  /app/projects                    -> Project list (owned + invited projects)
  /app/notifications               -> Notification center
  /app/[projectSlug]               -> Project dashboard (overview)
  /app/[projectSlug]/tasks         -> Task list (Linear-style, primary view)
  /app/[projectSlug]/board         -> Kanban board view
  /app/[projectSlug]/timeline      -> Timeline / Gantt-lite view
  /app/[projectSlug]/deliverables  -> Deliverables checklist
  /app/[projectSlug]/research      -> Research hub
  /app/[projectSlug]/schedule      -> Daily schedule view
  /app/[projectSlug]/settings      -> Project settings (owner only)
  /app/[projectSlug]/settings/members -> Project members and invites (owner only)
```

---

## Page-by-Page Specifications

### 1. App Shell ( /app )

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

### 2. Project Dashboard ( /app/[projectSlug] )

Overview showing project health at a glance.

**Components:**
- Project title, description, date range, overall progress bar
- Phase progress cards: each phase as a card showing completion (e.g. "Research & Audit: 4/4 done")
- Stats row: total tasks, completed, hours estimated vs actual, deliverables completed
- Recent activity feed (last 10 actions)
- Upcoming deliverables
- Quick actions: "Add Task", "View Board", "Export Report"

### 3. Tasks View ( /app/[projectSlug]/tasks )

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

### 4. Board View ( /app/[projectSlug]/board )

Kanban grouped by status.

**Columns:** Backlog, To Do, In Progress, In Review, Done
- Cards: identifier, title, priority dot, phase tag, hours
- Drag and drop between columns
- Column count headers, "+ Add task" at bottom
- Same filter bar as task list

### 5. Timeline View ( /app/[projectSlug]/timeline )

Gantt-lite horizontal timeline.

- X-axis: Days 1-14. Y-axis: Tasks grouped by phase.
- Horizontal bars per task, color-coded by phase
- Click bar opens task detail
- Today marker, phase labels on left
- Simple — not a full Gantt. A visual schedule.

### 6. Deliverables View ( /app/[projectSlug]/deliverables )

Checklist of all project outputs.

- Group by category (Research, Brand, Design System, Website, Product, Prototypes, Handoff, Comms, Final QA)
- Each row: checkbox, name, format badge, day due, assignee avatar, status dropdown, link field
- Progress bar per category + overall percentage
- Filter: all / incomplete / complete / assigned to me
- Export as markdown
- Collaborators can check off and add links to deliverables assigned to them. Cannot modify unassigned deliverables.

### 7. Research Hub ( /app/[projectSlug]/research )

Central research workspace.

**Tabs:**
- **Competitors**: Card grid. Each card: name, key observations, strengths, weaknesses. Editable inline.
- **Personas**: 3-column layout. Fields: name, role, company size, goals, pain points, tech comfort, decision factors, success metrics.
- **Heuristics**: Table with Nielsen's 10. Columns: name, what to check, score (1-5), notes. Auto-average.
- **References**: Bookmark list. Category tag, name, URL, description. Sortable/filterable.
- **Notes**: Markdown notepad for freeform research.

### 8. Daily Schedule ( /app/[projectSlug]/schedule )

Day-by-day sprint view.

- Vertical timeline of day cards
- Each card: day number, date, phase badge, morning block, afternoon block, deliverables, total hours
- Current day highlighted
- Expandable/collapsible cards
- Links to related tasks per day
- Week separators

---

## Preloaded Seed Data

Ship with a complete "AutoCrew" project demonstrating all features. All 52 tasks, 50 deliverables, 14 phases, 14 daily schedule entries, 41 research items. Full seed data is defined in the `convex/seed.ts` file.

Run: `npx convex run seed:seedDatabase`

The first user to sign up is auto-linked to the AutoCrew project as owner (via auth callback in `convex/auth.ts`).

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
- Email notifications to project members via Resend (scheduled via `activity_helpers.ts`)

### 9. Project Collaboration

**Roles:**

| Action | Owner | Collaborator | Viewer |
|---|---|---|---|
| View project/tasks/deliverables/research/schedule | Yes | Yes | Yes |
| Create/edit tasks | Yes | Yes | No |
| Change task status/priority | Yes | Yes | No |
| Delete/reorder tasks | Yes | No | No |
| Create/edit/delete phases | Yes | No | No |
| Comment on tasks/deliverables | Yes | Yes | No |
| @mention project members | Yes | Yes | No |
| Update deliverables | Yes | Yes | No |
| Create/delete deliverables | Yes | No | No |
| Update research | Yes | Yes | No |
| Create/delete research | Yes | No | No |
| Invite/remove members | Yes | No | No |
| Edit project settings | Yes | No | No |
| View comments | Yes | Yes | Yes |
| View activity feed | Yes | Yes | Yes |

**Invite Flow:**

1. Owner opens Project Settings > Members
2. Clicks "Invite Member", enters email, selects role (collaborator or viewer)
3. System creates a `projectMembers` record with status "pending" and unique `inviteToken`
4. Email invitation sent via Resend (with invite link)
5. Owner can also copy the invite link: `productbrainbox.ai/invite/[inviteToken]`
6. Recipient clicks link. If they have an account, they sign in and get added. If no account, they sign up first, then get added (auto-linked via auth callback matching email).

**Authorization (Convex backend):**

`convex/lib/permissions.ts` exports:
- `checkAccess(ctx, projectId, subjectOrUserId, minimumRole)` — server-side permission check
- `extractUserId(subject)` — splits `identity.subject` on `|` to get userId

Call `checkAccess` at the top of every Convex query/mutation that touches project data. The frontend hides UI elements users can't use, but enforcement is always server-side.

Role hierarchy: owner > collaborator > viewer. A check for "collaborator" also passes for "owner".

**Comments System:**
- Flat list (not threaded). Newest at bottom. Like Linear.
- Markdown support via react-markdown + remark-gfm
- @mentions store `@[Name](userId)` in body text. Render as styled emerald chips.
- Authors can edit and delete their own comments.
- Creating a comment with @mentions triggers notification creation in the same Convex mutation.

**In-App Notifications:**
- Bell icon in top bar with unread count badge
- Click opens dropdown panel with recent notifications
- Click notification to navigate to relevant task/deliverable
- "Mark all as read" button
- `/app/notifications` page for full history

**What NOT to build for collaboration in v1:**
- No real-time presence indicators (who's online)
- No threaded/nested comments
- No reactions on comments
- No file attachments on comments
- No task assignment (only deliverable assignment)

---

## Component Architecture (actual implementation)

```
components/
  app/                            # App shell
    app-header.tsx                -- Top bar with breadcrumbs, actions, notifications
    app-sidebar.tsx               -- Collapsible sidebar navigation (shadcn Sidebar)
    command-palette.tsx           -- Cmd+K search and actions (shadcn Command)
    project-actions.tsx           -- Project-level action buttons
    project-switcher.tsx          -- Project dropdown switcher
    user-menu.tsx                 -- User avatar dropdown (signout, settings)
    view-switcher.tsx             -- List/Board/Timeline toggle

  board/                          # Kanban board view
    board-card.tsx                -- Kanban card
    board-column.tsx              -- Single status column
    board-view.tsx                -- Full board layout

  collaboration/                  # Invites + members
    invite-accept-page.tsx        -- /invite/[token] accept/decline
    invite-dialog.tsx             -- Invite member dialog
    member-list.tsx               -- List of project members
    member-row.tsx                -- Single member row

  comments/                       # Comments system
    comment-input.tsx             -- Markdown input with @mention
    comment-item.tsx              -- Single comment
    comment-list.tsx              -- Flat comment list
    mention-dropdown.tsx          -- @mention autocomplete

  dashboard/                      # Project dashboard widgets
    dashboard-stats.tsx           -- KPI stat cards
    phase-progress.tsx            -- Phase completion cards
    recent-activity.tsx           -- Activity feed
    upcoming-deliverables.tsx     -- Upcoming deliverables

  deliverables/                   # Deliverables tracking
    deliverable-filters.tsx       -- Filter controls
    deliverable-list.tsx          -- Grouped checklist
    deliverable-row.tsx           -- Single deliverable row

  notifications/                  # Notification system
    notification-bell.tsx         -- Bell icon with badge
    notification-dropdown.tsx     -- Notification panel
    notification-item.tsx         -- Single notification

  projects/                       # Project creation/management
    create-project-dialog.tsx     -- Create dialog with AI generation options
    description-enhancer.tsx      -- AI description enhancement
    generation-progress.tsx       -- Real-time AI generation progress
    project-card.tsx              -- Project card for list view

  providers/                      # React context providers
    convex-provider.tsx           -- ConvexProvider + ConvexAuthProvider
    theme-provider.tsx            -- next-themes ThemeProvider

  research/                       # Research hub
    competitor-card.tsx           -- Competitor analysis card
    create-research-dialog.tsx    -- Create research item dialog
    heuristic-card.tsx            -- Heuristic evaluation card
    persona-card.tsx              -- Persona card
    reference-card.tsx            -- Reference bookmark card
    research-tabs.tsx             -- Tab navigation for research categories

  schedule/                       # Daily schedule
    day-card.tsx                  -- Single day card
    schedule-timeline.tsx         -- Full schedule view

  tasks/                          # Task management (11 components)
    create-task-dialog.tsx        -- New task dialog
    task-detail-description.tsx   -- Task description section
    task-detail-fields.tsx        -- Task metadata fields
    task-detail-header.tsx        -- Task detail header
    task-detail-notes.tsx         -- Task notes section
    task-detail-panel.tsx         -- Slide-over detail panel (shadcn Sheet)
    task-filters.tsx              -- Filter/sort controls
    task-group-header.tsx         -- Group header (phase/status/priority)
    task-list-header.tsx          -- List column headers
    task-list.tsx                 -- Full list view
    task-row.tsx                  -- Single task row

  timeline/                       # Timeline view
    timeline-bar.tsx              -- Single task bar
    timeline-grid.tsx             -- Grid layout
    timeline-view.tsx             -- Full timeline

  shared/                         # Reusable shared components (14)
    avatar-stack.tsx              -- Overlapping member avatars
    deliverable-status-badge.tsx  -- Deliverable status badge
    empty-state.tsx               -- Empty state with CTA
    error-boundary.tsx            -- Error boundary wrapper
    page-skeleton.tsx             -- Full page skeleton loader
    phase-tag.tsx                 -- Phase color tag
    priority-icon.tsx             -- Priority indicator (HugeIcons)
    priority-select.tsx           -- Priority dropdown
    role-badge.tsx                -- Owner/Collaborator/Viewer badge
    status-badge.tsx              -- Task status badge
    status-select.tsx             -- Status dropdown
    task-card-skeleton.tsx        -- Task card skeleton (for board)
    task-row-skeleton.tsx         -- Task row skeleton (for list)
    user-avatar.tsx               -- Avatar with fallback initials

  ui/                             # shadcn/ui components (33)
    (auto-managed by shadcn CLI)
```

---

## Hooks (actual implementation)

```
hooks/
  use-auth.ts                -- Auth state (isLoading, isAuthenticated, signIn, signOut)
  use-comment-count.ts       -- Comment count for tasks/deliverables
  use-current-user.ts        -- Current user data from Convex
  use-generation-status.ts   -- AI generation status polling
  use-keyboard-shortcuts.ts  -- Global keyboard shortcut handler
  use-mobile.ts              -- Mobile viewport detection
  use-permissions.ts         -- User permissions for current project
  use-project.ts             -- Project data fetching
  use-task-selection.ts      -- Multi-select task state
  use-view-mode.ts           -- View mode state (list/board/timeline)
```

---

## Convex Backend (actual implementation)

### Core Files

```
convex/
  schema.ts                  -- Full schema definition (12 tables)
  auth.ts                    -- @convex-dev/auth setup with callbacks
  auth.config.ts             -- Auth provider configuration
  http.ts                    -- HTTP router (auth routes)
  seed.ts                    -- AutoCrew seed data (action)

  # Table files (one per table)
  projects.ts                -- CRUD + generation status
  tasks.ts                   -- CRUD + status updates
  phases.ts                  -- CRUD
  deliverables.ts            -- CRUD + status updates
  research.ts                -- CRUD
  dailySchedule.ts           -- CRUD
  activity.ts                -- Read queries (writes via activity_helpers)
  comments.ts                -- CRUD + @mention notifications
  projectMembers.ts          -- Invite, accept, decline, remove, updateRole
  notifications.ts           -- CRUD + unread count + mark as read
  users.ts                   -- getCurrentUser
  emailPreferences.ts        -- Get/update email prefs
  emails.ts                  -- Node action: send emails via Resend
  emailNotifications.ts      -- Email notification handlers
  admin.ts                   -- Admin utilities

  # Shared libraries
  lib/
    permissions.ts           -- checkAccess, extractUserId
    activity_helpers.ts      -- createActivity helper (used in mutations)
    email_templates.ts       -- HTML/text email templates

  # AI generation pipeline
  ai/
    orchestrator.ts          -- Entry point (internalAction)
    generateStructure.ts     -- Phase 1 (internalAction)
    generateTasks.ts         -- Phase 2 (internalAction)
    generateResearch.ts      -- Phase 3 (internalAction)
    enhanceDescription.ts    -- Description enhancer (public action)
    llmClient.ts             -- LLM API client
    promptBuilder.ts         -- System prompts
    parseResponse.ts         -- Zod response parsers
    saveGenerated.ts         -- DB save mutations (internalMutation)
    queries.ts               -- Internal queries (bypass auth)
    types.ts                 -- Types + helpers
```

### Convex Rules
- Schema in `convex/schema.ts`
- One file per table
- `query` for reads, `mutation` for writes, `action` for external calls
- Every mutation returns the created/updated record ID
- Index frequently queried fields (projectId, phaseId, status, userId)
- **Authorization**: Every query/mutation touching project data calls `checkAccess` from `convex/lib/permissions.ts`
- Role hierarchy: owner > collaborator > viewer
- Comments and notifications created in same mutation
- Activity logging via `createActivity` helper from `convex/lib/activity_helpers.ts`
- AI pipeline uses `internalAction`/`internalMutation` (bypass auth when called from scheduler)
- `"use node"` directive required at top of files calling external APIs

---

## Code Conventions

### File Structure
```
app/
  (auth)/               # Login, signup
  invite/[inviteToken]/ # Invite acceptance page (public)
  (app)/                # Authenticated app routes
    layout.tsx          # App shell with sidebar
    notifications/      # Notification center
    [projectSlug]/      # Project-specific pages
      settings/members/ # Project members management (owner only)
components/             # Reusable components (by domain)
convex/                 # Convex backend
  ai/                   # AI generation pipeline
  lib/                  # Shared utilities
hooks/                  # Custom React hooks
lib/                    # Frontend utilities, helpers, constants
public/                 # Static assets (SVGs)
```

### Naming
- Components: PascalCase (`TaskRow.tsx`)
- Component files: kebab-case (`task-row.tsx`)
- Hooks: camelCase with `use` prefix, files kebab-case (`use-auth.ts`)
- Convex functions: camelCase (`tasks.ts` > `getByProject`, `updateStatus`)
- CSS: Tailwind utilities only. No custom CSS files except globals.

### Component Rules
- `"use client"` only when the component needs interactivity
- Server components as default
- Extract hooks into `/hooks` when reused across 2+ components
- Every list component must handle empty state (use `EmptyState` from `components/shared/`)
- All interactive elements keyboard accessible
- Never use `any`. Define interfaces for all props and data.
- Icons from `@hugeicons/react` + `@hugeicons/core-free-icons`, NEVER `lucide-react`
- Conditional Convex queries: `useQuery(api.x, condition ? args : "skip")`

### Animation Rules
- Page transitions: 150ms fade (Framer Motion AnimatePresence)
- Slide-over panels: 200ms slide from right
- Hover reveals: 100ms opacity (CSS only)
- Status changes: 150ms color transition
- No bounce, spring, or elastic. Linear-crisp.
- Loading: skeleton screens (use components from `shared/`), never spinners

### Keyboard Shortcuts
Implemented via `useKeyboardShortcuts` hook:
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
- **SEO**: App pages don't need SEO (marketing site in separate repo).
- **Error handling**: Toast notifications via Sonner. Never show raw errors. Graceful fallbacks.

---

## What NOT to Build (v1 Scope)

- No real-time multiplayer editing (simultaneous editing of the same field)
- No file upload / storage (just URL links)
- No mobile-native features
- No billing / payments
- No AI chat / conversational editing of plans (AI generates structured sprint plans only)
- No integrations (no Figma plugin, no Slack, no API)
- No threaded comments (flat comment list only, like Linear)

---

## Build Order (with completion status)

1. [x] **Project setup**: Next.js 16, Convex, Tailwind v4, shadcn (Radix Lyra/Emerald), @convex-dev/auth, Geist font, HugeIcons
2. [x] **Auth flow**: Login, signup, session management, protected routes (@convex-dev/auth with Password + Google)
3. [x] **Convex schema + seed data**: All 12 tables defined, seed script with AutoCrew data
4. [x] **App shell**: Sidebar, top bar, routing, dark mode with emerald theme
5. [x] **Task list view**: Grouped list with filters, inline editing, keyboard shortcuts
6. [x] **Task detail panel**: Slide-over with all fields, description, notes
7. [x] **Comments on tasks**: Comment list, comment input, @mention dropdown
8. [x] **Authorization layer**: `checkAccess` utility, permission checks in all Convex functions
9. [x] **Invite flow**: Members page, invite dialog, invite link page, email invites via Resend
10. [x] **Notifications**: Bell icon, dropdown, notification creation on mentions/comments/invites
11. [x] **AI Sprint Generation — LLM client**: llmClient.ts with Claude and OpenAI support, env var API keys
12. [x] **AI Sprint Generation — Prompt builder + parser**: promptBuilder.ts, parseResponse.ts with Zod validation
13. [x] **AI Sprint Generation — Phase 1**: generateStructure.ts (phases + daily schedule)
14. [x] **AI Sprint Generation — Phase 2**: generateTasks.ts (tasks + deliverables)
15. [x] **AI Sprint Generation — Phase 3**: generateResearch.ts (research brief)
16. [x] **Create Project dialog**: Form UI with AI generation options, description enhancer, generation progress
17. [ ] **Regenerate actions**: Partial regeneration for research, phase tasks, schedule
18. [x] **Board view**: Kanban with status columns
19. [x] **Project dashboard**: Stats, progress, activity feed, upcoming deliverables
20. [x] **Deliverables view**: Checklist with filters and progress
21. [x] **Schedule view**: Day cards
22. [x] **Research hub**: All tabs (competitors, personas, heuristics, references, notes)
23. [x] **Timeline view**: Horizontal bars
24. [x] **Command palette**: Search + quick actions
25. [ ] **Landing page**: In separate repository
26. [ ] **Polish**: Drag-and-drop reordering, bulk operations, markdown export, template save/load

---

## Quality Checklist

- [x] Data loads from Convex (no hardcoded mocks)
- [ ] Mutations use optimistic updates (partially done)
- [x] Empty state handled
- [x] Error state handled (Sonner toast)
- [x] Keyboard navigation works
- [x] Dark mode uses exact OKLCH emerald/gray variables
- [x] Light mode uses exact OKLCH light variables
- [x] Icons from HugeIcons, not Lucide
- [x] Font is Geist, not Inter
- [ ] No TypeScript errors (some `as any` casts in auth callbacks)
- [ ] No `any` types (some exist in auth and activity helpers)
- [ ] Mobile doesn't break (needs testing)
- [x] shadcn components use Radix Lyra style
- [x] All Convex functions that touch project data call `checkAccess`
- [ ] Collaborators cannot edit tasks/phases/settings (needs full testing)
- [ ] Viewers cannot comment or edit anything (needs full testing)
- [x] UI hides actions the current user's role cannot perform

## Things to Avoid

- No `console.log` in production code (use `console.error`/`console.warn` only for error handling)
- No inline styles. Tailwind only.
- No `useEffect` for data fetching (use Convex `useQuery`)
- No REST API routes. Convex only (except email sending via Resend in Node actions).
- No localStorage for app state. Convex is truth.
- No placeholder text. Use real seed data copy.
- No loading spinners. Skeleton screens only (components in `shared/`).
- No default shadcn styling. Radix Lyra + Emerald only.
- No Lucide icons. HugeIcons only (`@hugeicons/react` + `@hugeicons/core-free-icons`).
- No Inter font. Geist only (via `next/font/google`).
- No manual color values. CSS variables only (bg-primary, text-muted-foreground, etc.).
- No scope creep. Build what's in the prompt.
- No frontend-only permission checks. All authorization goes through `checkAccess` in Convex.
- No threaded comments. Flat list only.
- No Better Auth imports. Auth is `@convex-dev/auth`.
- No `geist` npm package. Font loaded via `next/font/google`.
- No `apiKeys` table. AI API keys are Convex env vars.

---

## Environment Variables

### Convex Environment Variables (set via Convex dashboard)
```
ANTHROPIC_API_KEY        # Claude API key for AI generation
OPENAI_API_KEY           # OpenAI API key for AI generation
RESEND_API_KEY           # Resend API key for transactional emails
AUTH_GOOGLE_ID           # Google OAuth client ID
AUTH_GOOGLE_SECRET       # Google OAuth client secret
```

### Next.js Environment Variables (.env.local)
```
NEXT_PUBLIC_CONVEX_URL   # Convex deployment URL
```

---

## Final Notes for Claude Code

- Read this CLAUDE.md file in the project root before starting any work. It contains code conventions, quality checklists, and things to avoid.
- The app name is **ProductBrainBox**. Use this in all UI text, meta tags, page titles, and branding. The domain is **productbrainbox.ai**.
- Prioritize working software over perfect code. Ship each feature end-to-end before moving to the next.
- Use shadcn Radix Lyra components with the emerald theme. Do not use default shadcn styling. Do not use New York style.
- Use HugeIcons (`@hugeicons/react` + `@hugeicons/core-free-icons`) for all icons. Do not use Lucide.
- Use Geist font via `next/font/google`. Do not use Inter. Do not install the `geist` npm package.
- Auth is `@convex-dev/auth` with Password + Google. Not Better Auth.
- userId is extracted from `identity.subject` via `extractUserId()` which splits on `|`.
- Every Convex mutation should use optimistic updates.
- Every Convex query and mutation that touches project data must call `checkAccess` to verify the user's role. Frontend guards (hiding buttons) are for UX, not security. Enforcement is server-side.
- Use Framer Motion sparingly — page transitions, slide-overs, subtle hovers only. No bouncy animations.
- Seed data is in `convex/seed.ts`. Run with `npx convex run seed:seedDatabase`. It's idempotent. First signup auto-links to AutoCrew project.
- The marketing landing page is in a separate repository. The root `/` route redirects to `/login`.
- Comments are flat (not threaded). @mentions store userId references as `@[Name](userId)`. Notification creation happens inside the same Convex mutation as the comment creation.
- AI API keys are Convex env vars (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`), not per-user.
- AI generation uses `"use node"` directive, `internalAction`/`internalMutation`, and `ctx.scheduler.runAfter` chaining.
- Activity logging uses `createActivity` from `convex/lib/activity_helpers.ts`, which also schedules email notifications.
