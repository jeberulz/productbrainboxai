# ProductBrainBox — Project Rules

## What This Project Is

ProductBrainBox is a product design sprint planning tool. Think Linear, but built for designers who ship. It tracks tasks, deliverables, research, and daily schedules for design projects.

Target user: Senior product designers who also code. They want speed, keyboard shortcuts, and zero fluff.

## Tech Stack

- Next.js 15 (App Router, server components by default, client components only when needed)
- Convex (real-time backend, no REST APIs, no polling)
- Better Auth (authentication)
- shadcn/ui (base components — Lyra style, Emerald theme, Gray base, Radix UI)
- Tailwind CSS v4
- HugeIcons (icon library — NOT Lucide)
- Geist font (NOT Inter)
- Framer Motion (animations — use sparingly)

## shadcn/ui Configuration

### CRITICAL: The app UI must use this exact shadcn configuration

The product UI (everything behind auth at /app/*) follows this shadcn preset exactly. Do not deviate from these settings.

```
Base:        Radix UI
Style:       Lyra
Base Color:  Gray
Theme:       Emerald
Icon Library: HugeIcons
Font:        Geist
Radius:      Default (0.625rem)
Menu Color:  Default
Menu Accent: Subtle
```

**shadcn init reference URL:**
https://ui.shadcn.com/create?base=radix&style=lyra&baseColor=gray&theme=emerald&iconLibrary=hugeicons&font=geist&menuAccent=subtle&menuColor=default&radius=default

### shadcn Init Command

When initializing shadcn, use these exact settings:
```bash
npx shadcn@latest init \
  --style lyra \
  --base-color gray \
  --theme emerald \
  --icon-library hugeicons \
  --css-variables
```

### CSS Theme Variables (copy into globals.css exactly)

These are the exact OKLCH values for the Emerald theme with Gray base in Lyra style. Use these verbatim.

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

### HEX Fallback Reference (for when you need hex values outside CSS vars)

These are the equivalent hex values for quick reference:

**Dark mode (default for app):**
- Background: `#0a0a0a`
- Foreground: `#fafafa`
- Card/Popover: `#171717`
- Primary (Emerald): approximately `#34d399` (emerald-400 range in dark)
- Primary foreground: dark green `#1a3a2a`
- Secondary: `#262626`
- Muted: `#262626`
- Muted foreground: `#a1a1a1`
- Accent: `#404040`
- Destructive: `#ff6568`
- Border: `rgba(255, 255, 255, 0.1)`
- Input: `rgba(255, 255, 255, 0.15)`

**Light mode:**
- Background: `#ffffff`
- Foreground: `#0a0a0a`
- Primary (Emerald): approximately `#059669` (emerald-600 range)
- Secondary: `#f5f5f5`
- Border: `#e5e5e5`

### Font: Geist

Install and configure Geist as the primary font. NOT Inter.

```bash
npm install geist
```

```typescript
// app/layout.tsx
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';

// Apply to html element
<html className={`${GeistSans.variable} ${GeistMono.variable}`}>
```

```css
/* globals.css or tailwind config */
--font-sans: var(--font-geist-sans);
--font-mono: var(--font-geist-mono);
```

### Icons: HugeIcons

Use HugeIcons, NOT Lucide React. This matches the shadcn Lyra preset.

```bash
npm install hugeicons-react
```

```typescript
// Import icons from hugeicons-react
import { Home01Icon, Settings01Icon, ChartIcon } from 'hugeicons-react';

// Usage
<Home01Icon size={20} />
```

If a specific icon doesn't exist in HugeIcons, check their full catalog at https://hugeicons.com before falling back to Lucide. HugeIcons should cover 95%+ of needs.

### Component Styling Rules

- ALL shadcn components must use the Lyra style variant. Do not mix with default or New York styles.
- Primary buttons render with the Emerald green color (--primary). This is the main action color.
- Destructive actions use the red/coral color (--destructive).
- Ghost and outline button variants use the gray base colors.
- Menu accent is set to "subtle" — dropdown menus, command menus, and select menus use a subtle hover highlight, not a bold one.
- Menu color is "default" — menus use the standard popover background.
- Border radius is 0.625rem (10px) everywhere. Don't override this per-component.
- Do NOT manually set colors on shadcn components. Use the CSS variable system (bg-primary, text-muted-foreground, etc.).

---

## App vs Marketing: Two Different Designs

**App UI (/app/*)**: Uses the shadcn Lyra + Emerald theme described above. Dark mode default. All components from shadcn. This is the product.

**Marketing pages (/, /pricing, /about)**: Free to use a different visual style. Can use custom Tailwind classes, different color palette, different layout patterns. The marketing site sells the product — it doesn't need to look like the product. It just needs to look good.

Do not apply the shadcn/emerald theme to marketing pages. Those have their own design.

---

## Code Conventions

### File Structure
```
src/
  app/                    # Next.js App Router pages
    (marketing)/          # Public pages (landing, pricing)
    (auth)/               # Login, signup
    (app)/                # Authenticated app routes
      layout.tsx          # App shell with sidebar
      [projectSlug]/      # Project-specific pages
  components/             # Reusable components (organized by domain)
  convex/                 # Convex backend (schema, functions, seed)
  lib/                    # Utilities, helpers, constants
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
- Use `"use client"` only when the component needs interactivity (state, effects, event handlers)
- Keep server components as the default
- Extract hooks into `/hooks` when logic is reused across 2+ components
- Every component that renders a list must handle the empty state
- All interactive elements must be keyboard accessible
- Never use `any` type. Define interfaces for all props and data shapes.
- Import icons from `hugeicons-react`, not `lucide-react`

### Convex Rules
- Schema defined in `convex/schema.ts`
- One file per table: `convex/tasks.ts`, `convex/projects.ts`, etc.
- Use `query` for reads, `mutation` for writes, `action` for external calls
- Every mutation should return the updated/created record ID
- Seed data lives in `convex/seed.ts` as an action
- Index frequently queried fields (projectId, phaseId, status)

### Animation Rules
- Page transitions: 150ms fade (Framer Motion `AnimatePresence`)
- Slide-over panels: 200ms slide from right
- Hover reveals: 100ms opacity transition (CSS only, no Framer Motion)
- Status changes: subtle 150ms color transition
- No bounce, spring, or elastic animations. Keep it Linear-crisp.
- Loading: skeleton screens, never spinners

### Keyboard Shortcuts
Implement these globally via a `useKeyboardShortcuts` hook:
- `Cmd+K` > Command palette
- `j` / `k` > Navigate up/down in task list
- `Enter` > Open selected task
- `Escape` > Close panel/modal/palette
- `x` > Toggle task selection
- `1-4` > Set priority (1=urgent, 2=high, 3=medium, 4=low)
- `s` > Cycle status forward
- `c` > Create new task
- `b` > Switch to board view
- `l` > Switch to list view
- `t` > Switch to timeline view
- Do NOT capture shortcuts when user is typing in an input/textarea

## Interaction Patterns (Linear-inspired UX, shadcn Lyra UI)

The UX patterns come from Linear. The UI components come from shadcn Lyra/Emerald. Do not confuse these two concerns.

- Command palette (Cmd+K): Use shadcn `Command` component with emerald accent
- Keyboard shortcuts for all major actions (display shortcut hints in tooltips)
- Smooth page transitions (150-200ms fade/slide)
- Hover states that reveal secondary actions
- Inline editing on click (titles, descriptions, status)
- Drag-and-drop for reordering tasks within views
- Toast notifications: Use shadcn `Sonner` component (bottom-right, auto-dismiss 3s)
- No loading spinners: Use skeleton screens and optimistic updates
- Dropdowns and selects: Use shadcn `DropdownMenu` and `Select` with subtle menu accent
- Dialogs: Use shadcn `Dialog` or `AlertDialog` with the card background color
- Tables: Use shadcn `Table` component for list views
- Badges: Use shadcn `Badge` for status, priority, and phase tags

---

## Build Priorities

Build features in this exact order. Ship each one end-to-end before starting the next.

1. Convex schema + seed data (get the database populated first)
2. Auth (Better Auth with email + Google)
3. App shell (sidebar, routing, theme with Lyra/Emerald applied)
4. Task list view (this is the most important feature — spend extra time here)
5. Task detail slide-over panel
6. Board view (Kanban)
7. Project dashboard
8. Deliverables view
9. Schedule view
10. Research hub
11. Timeline view
12. Command palette
13. Landing page (different design from app)
14. Polish pass (animations, empty states, error handling)

## Quality Checklist (Before Moving to Next Feature)

- [ ] All data loads from Convex (no hardcoded mock data in components)
- [ ] Mutations use optimistic updates
- [ ] Empty state is handled
- [ ] Error state is handled (toast on failure using Sonner)
- [ ] Keyboard navigation works
- [ ] Dark mode uses the exact Emerald/Gray OKLCH variables above
- [ ] Light mode uses the exact light theme OKLCH variables above
- [ ] Icons are from HugeIcons, not Lucide
- [ ] Font is Geist, not Inter
- [ ] No TypeScript errors
- [ ] Components are properly typed (no `any`)
- [ ] Mobile doesn't break (doesn't need to be optimized, just not broken)
- [ ] shadcn components use Lyra style (not default or New York)

## Things to Avoid

- No `console.log` in production code
- No inline styles. Tailwind only.
- No `useEffect` for data fetching (use Convex `useQuery`)
- No REST API routes. All data goes through Convex.
- No localStorage for app state. Convex is the source of truth.
- No AI-generated placeholder text ("Lorem ipsum"). Use real copy from the seed data.
- No loading spinners. Skeleton screens only.
- No default shadcn styling. Every component must use the Lyra style with Emerald theme.
- No Lucide icons. Use HugeIcons.
- No Inter font. Use Geist.
- No manually hardcoded colors. Use the CSS variable system (bg-primary, text-primary, etc.)
- Do not add features not listed in the prompt. No scope creep.
- Do not apply the shadcn/emerald theme to marketing pages. Those have their own design.

## Seed Data

The seed function in `convex/seed.ts` should:
1. Check if data already exists (idempotent)
2. Create the AutoCrew project
3. Create all 14 phases
4. Create all 52 tasks with correct phase references
5. Create all 50 deliverables
6. Create 14 daily schedule entries
7. Create research entries (6 competitors, 10 heuristics, 3 personas, 22 references)

Run seed with: `npx convex run seed:seedDatabase`
