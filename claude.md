# ProductBrainBox — Project Rules

**Domain:** productbrainbox.ai

## What This Project Is

ProductBrainBox is the brainbox for product designers. A dedicated workspace to plan, manage, and deliver full product design projects in a 360 approach — from research through handoff, all in one tool.

Target user: Senior product designers who also code. They want speed, keyboard shortcuts, and zero fluff.

## Tech Stack

- Next.js 15 (App Router, server components by default, client components only when needed)
- Convex (real-time backend, no REST APIs, no polling)
- Better Auth (authentication)
- shadcn/ui (Lyra style, Emerald theme, Gray base, Radix UI)
- Tailwind CSS v4
- HugeIcons (icon library — NOT Lucide)
- Geist font (NOT Inter)
- Framer Motion (animations — use sparingly)

## shadcn/ui Configuration

### CRITICAL: The app UI must use this exact shadcn configuration

The product UI (everything behind auth at /app/*) follows this shadcn preset exactly. Do not deviate.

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

**Reference URL:**
https://ui.shadcn.com/create?base=radix&style=lyra&baseColor=gray&theme=emerald&iconLibrary=hugeicons&font=geist&menuAccent=subtle&menuColor=default&radius=default

### shadcn Init Command

```bash
npx shadcn@latest init \
  --style lyra \
  --base-color gray \
  --theme emerald \
  --icon-library hugeicons \
  --css-variables
```

### CSS Theme Variables (copy into globals.css exactly)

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

**Dark mode (default):**
- Background: `#0a0a0a` | Foreground: `#fafafa`
- Card/Popover: `#171717` | Primary: ~`#34d399` | Destructive: `#ff6568`
- Secondary/Muted: `#262626` | Muted foreground: `#a1a1a1` | Accent: `#404040`
- Border: `rgba(255,255,255,0.1)` | Input: `rgba(255,255,255,0.15)`

**Light mode:**
- Background: `#ffffff` | Foreground: `#0a0a0a` | Primary: ~`#059669`
- Secondary: `#f5f5f5` | Border: `#e5e5e5`

### Font: Geist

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

### Icons: HugeIcons

```bash
npm install hugeicons-react
```

```typescript
import { Home01Icon, Settings01Icon, ChartIcon } from 'hugeicons-react';
<Home01Icon size={20} />
```

### Component Styling Rules

- ALL components use Lyra style. Do not mix with default or New York.
- Primary buttons = Emerald green (--primary). Main action color.
- Destructive = coral red (--destructive).
- Ghost/outline variants = gray base.
- Menu accent = subtle. Dropdowns and command menus use subtle hover.
- Border radius = 0.625rem everywhere. Don't override per-component.
- Never manually set colors. Use CSS variables (bg-primary, text-muted-foreground, etc.).

---

## App vs Marketing: Two Different Designs

**App UI (/app/*)**: shadcn Lyra + Emerald. Dark mode default. All components from shadcn.

**Marketing pages (/, /pricing, /about)**: Own visual design. Do not apply emerald theme to marketing pages.

---

## Code Conventions

### File Structure
```
src/
  app/
    (marketing)/          # Public pages (landing, pricing)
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

## Interaction Patterns (Linear UX, shadcn Lyra UI)

- Command palette: shadcn Command component with emerald accent
- Keyboard shortcuts with hint badges in tooltips
- 150-200ms page transitions
- Hover reveals for secondary actions
- Inline editing on click (owner only — hide edit affordances for collaborators/viewers)
- Drag-and-drop for task reordering (owner only)
- Toasts: shadcn Sonner (bottom-right, 3s auto-dismiss)
- Skeleton screens + optimistic updates (no spinners)
- Dropdowns/selects: shadcn DropdownMenu, Select (subtle accent)
- Dialogs: shadcn Dialog/AlertDialog (card bg)
- Tables: shadcn Table
- Badges: shadcn Badge for status/priority/phase/role
- Comments: flat list at bottom of task detail. @mention dropdown triggered by `@` key.
- Notifications: bell icon in top bar. Dropdown with unread items. Emerald dot for unread count.
- Member avatars: small avatar stack in top bar showing project members. Use shadcn Avatar with fallback initials.

---

## Build Priorities

1. Convex schema + seed data (all tables including projectMembers, comments, notifications)
2. Auth (Better Auth with email + Google)
3. App shell (sidebar, routing, Lyra/Emerald dark theme)
4. Task list view (most important — spend extra time)
5. Task detail slide-over
6. Comments on tasks (comment list, input, @mentions, comment count badges)
7. Authorization layer (`checkAccess` utility, add to all Convex functions)
8. Invite flow (settings > members, invite dialog, /invite/[token] page)
9. Notifications (bell icon, dropdown, triggers on mentions/comments/invites)
10. Board view (Kanban)
11. Project dashboard
12. Deliverables view (with assignee + collaborator permissions)
13. Schedule view
14. Research hub
15. Timeline view
16. Command palette
17. Landing page (own design)
18. Polish (animations, empty states, error handling)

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
- No emerald theme on marketing pages.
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
