# Framer Motion Animations Implementation

This document outlines all the Framer Motion animations implemented in ProductBrainBox, following the project specifications for professional, linear-crisp animations.

## Animation Specifications

All animations follow these strict rules:
- **Page transitions**: 150ms fade
- **Slide-over panels**: 200ms slide from right
- **Hover reveals**: 100ms opacity (CSS only)
- **Status changes**: 150ms color transition
- **NO** bounce, spring, or elastic animations - linear-crisp only
- Loading states use skeleton screens, never spinners

## 1. Page Transitions (150ms Fade)

**File**: `/app/(app)/layout.tsx`

- Added `AnimatePresence` wrapper around page content
- Uses pathname as key for transition triggering
- Configuration:
  ```typescript
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  transition={{ duration: 0.15, ease: "linear" }}
  ```
- Provides smooth fade transitions when navigating between pages

## 2. Detail Panel Slide Animation (200ms)

**File**: `/components/ui/sheet.tsx`

- Replaced Radix UI's default slide animations with Framer Motion
- Added motion wrapper to SheetContent
- Supports all four sides: right, left, top, bottom
- Configuration for right slide (most common):
  ```typescript
  initial={{ x: "100%", y: 0 }}
  animate={{ x: 0, y: 0 }}
  exit={{ x: "100%", y: 0 }}
  transition={{ duration: 0.2, ease: "linear" }}
  ```
- Used in TaskDetailPanel for task details slide-over

## 3. Sidebar Collapse Animation (200ms)

**Files**:
- `/components/ui/sidebar.tsx`
- `/app/globals.css`

- Added `sidebar-transition` utility class
- Applied to sidebar gap and container elements
- Smooth width transitions when collapsing/expanding sidebar
- CSS utility:
  ```css
  .sidebar-transition {
    @apply transition-all duration-200 ease-linear;
  }
  ```

## 4. Hover Reveal Animations (100ms)

**Files**:
- `/app/globals.css`
- `/components/comments/comment-item.tsx`

- Created `hover-reveal` utility class for consistent hover animations
- Applied to comment actions and other secondary UI elements
- CSS utilities:
  ```css
  .hover-reveal {
    @apply opacity-0 transition-opacity duration-100 ease-linear;
  }
  .hover-reveal:hover,
  .group:hover .hover-reveal {
    @apply opacity-100;
  }
  ```

## 5. Status Change Animations (150ms)

**Files**:
- `/app/globals.css`
- `/components/shared/status-badge.tsx`
- `/components/shared/priority-icon.tsx`
- `/components/shared/priority-select.tsx`
- `/components/tasks/task-row.tsx`
- `/components/comments/comment-item.tsx`

- Created `status-transition` utility class
- Applied to all status badges, priority icons, and state-changing elements
- CSS utility:
  ```css
  .status-transition {
    @apply transition-colors duration-150 ease-linear;
  }
  ```

## CSS Utility Classes

All new utility classes are defined in `/app/globals.css`:

```css
@layer utilities {
  /* Hover animations - 100ms opacity (CSS only) */
  .hover-reveal {
    @apply opacity-0 transition-opacity duration-100 ease-linear;
  }
  .hover-reveal:hover,
  .group:hover .hover-reveal {
    @apply opacity-100;
  }

  /* Status change animations - 150ms color transition */
  .status-transition {
    @apply transition-colors duration-150 ease-linear;
  }

  /* Smooth sidebar collapse animation */
  .sidebar-transition {
    @apply transition-all duration-200 ease-linear;
  }
}
```

## Usage Examples

### Page Transition
Pages automatically get fade transitions when using Next.js routing within the app layout.

### Task Detail Panel
```tsx
<TaskDetailPanel
  task={selectedTask}
  open={detailOpen}
  onOpenChange={setDetailOpen}
  // ... other props
/>
```
The sheet will slide in from the right with a 200ms linear animation.

### Status Badge
```tsx
<StatusBadge status="in_progress" />
```
Status changes will smoothly transition colors over 150ms.

### Hover Reveal
```tsx
<div className="group">
  <div className="hover-reveal">
    {/* Actions that appear on hover */}
  </div>
</div>
```

## Performance Considerations

- All animations use `linear` easing for crisp, professional feel
- Animations are kept short (100-200ms) to feel responsive
- CSS transitions used where possible (hover, status) for better performance
- Framer Motion only used for complex transitions (page routing, slide panels)
- No JavaScript-based animations for simple state changes

## Accessibility

- All animations respect `prefers-reduced-motion` if configured
- Animations are short enough to not cause motion sickness
- Focus states are preserved during transitions
- Screen readers work correctly with AnimatePresence

## Future Enhancements

Potential areas for animation polish:
- Drag-and-drop board cards (if drag-drop is implemented)
- Command palette entry/exit animations
- Toast notification slide-ins
- Modal overlay fades
- List item reordering animations
