// convex/seed.ts
// Run with: npx convex run seed:seedDatabase
//
// This file contains ALL seed data for the AutoCrew demo project.
// It is idempotent — safe to run multiple times.

import { internalMutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { v } from "convex/values";

// ============================================================
// PROJECT
// ============================================================
const PROJECT = {
  name: "AutoCrew — Full Product Design",
  description:
    "Complete 360 product design for AutoCrew AI automation platform. Covers branding, visual identity, design system, website, product dashboard, onboarding, analytics, and handoff.",
  slug: "autocrew",
  status: "active" as const,
  startDate: "2026-02-09",
  endDate: "2026-02-26",
};

// ============================================================
// PHASES
// ============================================================
const PHASES = [
  { name: "Research & Audit", description: "Competitive analysis, heuristic audit, personas, journey mapping", order: 1, color: "#3B82F6", startDay: 1, endDay: 1 },
  { name: "Brand Foundation", description: "Brand strategy, tone of voice, messaging framework, product taxonomy", order: 2, color: "#8B5CF6", startDay: 2, endDay: 2 },
  { name: "Visual Identity", description: "Logo system, color palette, typography, iconography, illustration direction", order: 3, color: "#EC4899", startDay: 3, endDay: 3 },
  { name: "Design System", description: "Figma architecture, core components, layout components, spacing system", order: 4, color: "#F59E0B", startDay: 4, endDay: 4 },
  { name: "Website Polish", description: "Homepage redesign, pricing page, docs templates", order: 5, color: "#10B981", startDay: 5, endDay: 5 },
  { name: "Onboarding Flow", description: "Auth screens, setup wizard, embed guide, flow mapping", order: 6, color: "#06B6D4", startDay: 6, endDay: 6 },
  { name: "Dashboard", description: "Main dashboard, navigation system, empty states", order: 7, color: "#3B82F6", startDay: 7, endDay: 7 },
  { name: "Crew Management", description: "Crew list, crew detail, knowledge base UI", order: 8, color: "#8B5CF6", startDay: 8, endDay: 8 },
  { name: "Analytics & Conversations", description: "Analytics dashboard, conversation UI, contacts/leads", order: 9, color: "#EC4899", startDay: 9, endDay: 9 },
  { name: "Settings & Polish", description: "Settings pages, billing flow, system states, email templates", order: 10, color: "#F59E0B", startDay: 10, endDay: 10 },
  { name: "Prototype", description: "Interactive prototypes for onboarding and dashboard, Loom walkthroughs", order: 11, color: "#10B981", startDay: 11, endDay: 11 },
  { name: "Handoff", description: "Dev specs, handoff documentation, asset exports, component mapping", order: 12, color: "#06B6D4", startDay: 12, endDay: 12 },
  { name: "Comms Strategy", description: "Website copy, microcopy, content calendar, email sequences", order: 13, color: "#EF4444", startDay: 13, endDay: 13 },
  { name: "Final Delivery", description: "Design QA, accessibility audit, case study, Figma cleanup", order: 14, color: "#6366F1", startDay: 14, endDay: 14 },
];

// ============================================================
// TASKS (all 52)
// ============================================================
interface TaskSeed {
  identifier: string;
  day: number;
  phaseIndex: number; // index into PHASES array
  title: string;
  description: string;
  deliverable: string;
  priority: "urgent" | "high" | "medium" | "low" | "none";
  status: "todo" | "backlog" | "in_progress" | "in_review" | "done" | "cancelled";
  estimatedHours: number;
  tools: string[];
  notes: string;
}

const TASKS: TaskSeed[] = [
  // Day 1 — Research & Audit
  { identifier: "AC-001", day: 1, phaseIndex: 0, title: "Competitive audit: Intercom, Drift, Tidio, Crisp, Botpress, Voiceflow", description: `Conduct a structured competitive analysis of the 6 key players in the AI chatbot/customer support space. The goal is to identify patterns, gaps, and opportunities that will inform AutoCrew's positioning and design decisions.

## What to include
- Screenshot each competitor's onboarding flow (from signup to first chatbot live)
- Capture their main dashboard layout, navigation patterns, and information density
- Document their pricing page structure (tiers, feature comparison, CTAs)
- Record their chatbot widget designs (default appearance, customization options)
- Note any AI-specific features (knowledge base training, prompt editing, auto-responses)
- Catalog their empty states and loading patterns

## Acceptance criteria
- All 6 competitors documented with at least 15 screenshots each
- FigJam board organized by competitor with clear section labels
- Summary row identifying: 3 patterns to adopt, 3 gaps to exploit, 3 things to avoid
- Each competitor has a 2-3 sentence positioning summary

## References
- Intercom.com: market leader in customer messaging, study their Fin AI agent setup
- Drift.com: sales-focused chatbot, study their lead qualification flows
- Tidio.com: SMB-friendly freemium model, study their self-serve onboarding

## Watch out for
- Don't just screenshot — annotate what's working and what's not
- Don't skip mobile views. Check how each competitor handles their chatbot on mobile
- Don't only look at marketing sites. Sign up for free trials to see the actual product`, deliverable: "Competitor Analysis Doc (Figma/FigJam)", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma", "FigJam"], notes: "Screenshot key flows, pricing pages, dashboards, onboarding" },
  { identifier: "AC-002", day: 1, phaseIndex: 0, title: "Audit current AutoCrew site: heuristic evaluation, content gaps, visual inconsistencies", description: `Run a structured heuristic evaluation of the current AutoCrew website and product using Nielsen's 10 usability heuristics. Score each heuristic 1-5 and document specific issues with screenshots.

## What to include
- Score each of Nielsen's 10 heuristics on a 1-5 scale with evidence
- Screenshot every issue found (broken layouts, unclear copy, missing states)
- Document content gaps (pages that should exist but don't, missing information)
- Flag visual inconsistencies (different button styles, inconsistent spacing, mixed typography)
- Check current site on mobile, tablet, and desktop breakpoints
- Test keyboard navigation and basic screen reader compatibility

## Acceptance criteria
- All 10 heuristics scored with at least 2 specific observations per heuristic
- Issues categorized by severity: critical, major, minor, cosmetic
- Report organized as a Figma page with annotated screenshots
- Executive summary at the top with 5 highest-priority fixes

## References
- Nielsen Norman Group heuristic evaluation template
- Baymard Institute for e-commerce/SaaS UX benchmarks
- Apple HIG and Material Design for interaction pattern standards

## Watch out for
- Don't confuse "I don't like it" with "this is a usability problem." Ground findings in heuristics
- Don't skip error states. Intentionally trigger errors to see how the system handles them
- Document the positive findings too — what's working well should be preserved in the redesign`, deliverable: "Heuristic Audit Report", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Figma", "Loom"], notes: "Use Nielsen's 10 heuristics as framework" },
  { identifier: "AC-003", day: 1, phaseIndex: 0, title: "Define target personas: SMB owner, marketing manager, customer support lead", description: `Create 3 detailed user personas representing AutoCrew's primary target segments. Each persona should be research-informed and actionable — not a generic template filler.

## What to include
- Persona 1: SMB Owner (1-10 employees, non-technical, price-sensitive)
- Persona 2: Marketing Manager (50-200 employees, lead generation focus, CRM integration needs)
- Persona 3: Customer Support Lead (200-1000 employees, ticket volume problems, API/analytics needs)
- For each: name, photo, age, role, company size, primary goal, top pain point, tech comfort level, decision factor, success metric
- A "day in the life" scenario showing when and how they'd interact with AutoCrew
- Quotes that capture their mindset (realistic, not aspirational)

## Acceptance criteria
- 3 complete persona cards designed in Figma
- Each persona has all fields filled with specific, believable data
- Personas are visually distinct and easy to reference during design
- A comparison table showing how needs differ across the 3 personas

## References
- Intercom's published case studies for real customer profiles
- Tidio's customer stories page for SMB use cases
- HubSpot's buyer persona templates for structure

## Watch out for
- Don't make all personas tech-savvy. The SMB owner needs a genuinely no-code experience
- Don't use stock photo faces that look like models. Use realistic, relatable imagery
- Don't forget to include what would make each persona NOT choose AutoCrew (their objections)`, deliverable: "Persona Cards (3)", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Include goals, pain points, tech comfort level" },
  { identifier: "AC-004", day: 1, phaseIndex: 0, title: "Map user journey: Awareness > Sign up > Onboard > First crew > Value moment", description: `Map the end-to-end user journey from first hearing about AutoCrew to experiencing their first "aha moment" (a chatbot successfully answering a customer question on their site).

## What to include
- 5 journey stages: Awareness, Consideration, Sign Up, Onboarding, First Value
- For each stage: user actions, touchpoints, emotions, pain points, opportunities
- Channel mapping: how users find AutoCrew (Google, Product Hunt, referral, content)
- Drop-off risk identification at each transition point
- Time estimates: how long should each stage take (target: signup to first live chatbot under 15 minutes)
- Emotional arc showing confidence level throughout the journey

## Acceptance criteria
- Complete journey map in FigJam covering all 5 stages
- At least 3 pain points identified per stage
- Drop-off risks flagged with red indicators
- Mapped against all 3 personas (where their journeys differ)

## References
- Notion's onboarding journey (template-first approach)
- Loom's first-use experience (value in under 2 minutes)
- Calendly's signup-to-first-meeting flow (frictionless setup)

## Watch out for
- Don't assume everyone comes through the homepage. Map for direct links, invites, and integrations
- Don't skip the "consideration" phase. What happens between seeing AutoCrew and signing up?
- The journey doesn't end at "signed up." The real goal is "first crew live and working" `, deliverable: "User Journey Map", priority: "high", status: "todo", estimatedHours: 1, tools: ["FigJam"], notes: "Identify drop-off risks at each stage" },

  // Day 2 — Brand Foundation
  { identifier: "AC-005", day: 2, phaseIndex: 1, title: "Define brand strategy: positioning statement, brand attributes, personality", description: `Define AutoCrew's brand positioning in the crowded chatbot/AI customer support market. The output should clearly articulate what makes AutoCrew different and why someone would choose it over Intercom or Drift.

## What to include
- Positioning statement: "For [target audience] who [need], AutoCrew is the [category] that [key benefit] unlike [competitors] because [differentiator]"
- 5 brand attributes with definitions
- Brand personality: if AutoCrew were a person, who would they be?
- Brand promise: one sentence capturing the core value
- Competitive positioning map: 2x2 matrix plotting AutoCrew vs competitors

## Acceptance criteria
- Positioning statement understandable in 10 seconds by a non-designer
- Brand attributes that directly inform design decisions
- Competitive map showing clear white space AutoCrew occupies
- All content fits on a single page (1-pager format)

## References
- Stripe's brand positioning: technical but accessible
- Linear's brand: opinionated, focused, not trying to be everything
- Notion's early positioning: "All-in-one workspace" — clear category creation

## Watch out for
- Don't list "innovative" or "cutting-edge" as brand attributes. Every tech company claims these
- Don't position against all competitors simultaneously. Pick the 2-3 that matter most
- The positioning must explain why AutoCrew EXISTS, not just what it does`, deliverable: "Brand Strategy Doc (1-pager)", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Notion", "Google Docs"], notes: "Answer: What makes AutoCrew different from Intercom/Drift?" },
  { identifier: "AC-006", day: 2, phaseIndex: 1, title: "Define tone of voice: principles, do/don't examples across touchpoints", description: `Create a tone of voice guide that ensures every word in AutoCrew sounds like it comes from the same voice — across the website, product UI, emails, error states, and documentation.

## What to include
- 3-4 TOV principles (e.g., "Clear over clever", "Confident not arrogant")
- For each principle: definition, do example, don't example
- Touchpoint-specific guidelines: website hero copy, in-app microcopy, email subject lines, error messages, empty states, tooltips
- Word list: preferred terms vs avoided terms (e.g., "crew" not "bot", "set up" not "configure")
- 5 before/after copy rewrites showing the voice shift

## Acceptance criteria
- Anyone on the team can write copy that sounds like AutoCrew after reading this
- At least 15 do/don't examples across different touchpoints
- Word list has at least 20 entries
- 5 before/after examples demonstrating the voice

## References
- Stripe's UX writing: clear, concise, zero jargon
- Mailchimp's Content Style Guide: gold standard for TOV documentation
- Slack's voice: friendly but not silly, professional but not stiff

## Watch out for
- Don't make the voice too playful. AutoCrew is a business tool
- Don't write error messages that are "cute." Errors should be helpful and direct
- The voice should work for the Support Lead persona just as well as the SMB Owner`, deliverable: "Tone of Voice Guidelines", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Google Docs", "Figma"], notes: "Cover: website, in-app, emails, error states, empty states" },
  { identifier: "AC-007", day: 2, phaseIndex: 1, title: "Create messaging framework: headline hierarchy, taglines, value props per persona", description: `Build a structured messaging matrix that maps the right message to the right audience at the right funnel stage. This becomes the source of truth for all website and marketing copy.

## What to include
- Primary tagline and 3 alternatives
- Headline hierarchy: H1 (brand promise), H2 (feature category), H3 (specific benefit)
- 3 core value propositions with supporting evidence
- Persona-specific messaging for SMB Owner vs Marketing Manager vs Support Lead
- Funnel stage messaging: awareness (why care), consideration (why AutoCrew), decision (why now)
- Feature-to-benefit mapping for at least 10 core features

## Acceptance criteria
- Matrix covers all 3 personas x 3 funnel stages = 9 message combinations
- Each value prop has a headline, subheadline, and supporting proof point
- Feature-benefit mapping covers at least 10 features
- All messaging aligns with brand strategy and TOV

## References
- Stripe's homepage: benefit-led messaging with technical credibility
- Linear's marketing: opinionated, specific, avoids vague claims
- Vercel's messaging: clear value prop per audience

## Watch out for
- Don't write features as benefits. "AI-powered responses" is a feature. "Resolve 60% of tickets without a human" is a benefit
- Don't use the same message for all personas
- Read headlines out loud. If they sound like every other SaaS, rewrite them`, deliverable: "Messaging Matrix", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Google Sheets", "Figma"], notes: "Map messages to funnel stages" },
  { identifier: "AC-008", day: 2, phaseIndex: 1, title: "Develop naming conventions for features (Crews, Agents, Flows, etc.)", description: `Create a product taxonomy that gives every AutoCrew concept a consistent, memorable name. Good naming reduces cognitive load and makes the product feel cohesive.

## What to include
- Core concepts: what do we call chatbots? (Crews? Agents? Bots?) Pick one and commit
- Feature naming: knowledge base, conversation threads, lead capture, analytics views
- Status labels: what states can a crew be in? (draft, active, paused, archived)
- Action labels: what verbs to use? (create, set up, configure, launch, deploy)
- Hierarchy: how concepts relate (Workspace > Project > Crew > Conversation > Message)
- 3 naming principles for future features

## Acceptance criteria
- Every core concept has exactly one name (no synonyms in the UI)
- Naming hierarchy documented with a visual tree
- Names tested against the 3 personas — does the SMB Owner understand "Crew"?

## References
- Slack's naming: channels, threads, huddles — everyday words for complex concepts
- Figma's naming: frames, components, variants — precise but learnable
- Notion's naming: pages, databases, views — simple metaphors that scale

## Watch out for
- Don't use internal jargon. "Agent" might confuse non-technical users
- Don't pluralize inconsistently
- Test naming in a sentence: "I need to create a new [X]" — does it sound natural?`, deliverable: "Product Taxonomy Doc", priority: "high", status: "todo", estimatedHours: 1, tools: ["Notion"], notes: "Consistent naming = less cognitive load" },

  // Day 3 — Visual Identity
  { identifier: "AC-009", day: 3, phaseIndex: 2, title: "Design logo refinement/variations: wordmark, icon, favicon, dark/light modes", description: `Refine the AutoCrew logo into a complete logo system with all the variations needed for web, product, social, and print use cases.

## What to include
- Primary logo: full wordmark with icon
- Logo icon only: for favicon, app icon, avatar contexts
- Wordmark only: for inline text usage
- Dark/light mode variants
- Monochrome: single-color versions (black, white)
- Favicon: 16x16, 32x32 optimized for pixel clarity
- Social avatar: square crop for Twitter/LinkedIn/GitHub
- Clear space rules: minimum padding around the logo
- Minimum size: smallest legible display size

## Acceptance criteria
- All variations exported as SVG and PNG (2x, 3x)
- Logo legible at 24px height and beautiful at 200px
- Dark/light variants have sufficient contrast
- Clear space rules documented with visual guides

## References
- Linear's logo system: clean icon, works at every size
- Stripe's logo: minimal wordmark with strong icon
- Vercel's logo: triangle icon that works everywhere

## Watch out for
- Don't add too much detail to the icon. It needs to read at 16x16 pixels
- Don't use thin strokes — they disappear at small sizes
- Test the favicon in an actual browser tab`, deliverable: "Logo System (Figma)", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma", "Illustrator"], notes: "Include usage rules and clear space" },
  { identifier: "AC-010", day: 3, phaseIndex: 2, title: "Build color system: primary, secondary, semantic (success/error/warning), neutrals", description: `Define a complete color system for AutoCrew covering brand colors, UI semantic colors, and neutral palette. Every color must pass WCAG accessibility checks.

## What to include
- Primary color: main brand color with 9-step scale (50-900)
- Secondary color: supporting brand color with full scale
- Semantic colors: success (green), error (red), warning (amber), info (blue) with bg, text, border variants
- Neutral palette: 10 steps from white to near-black
- Dark mode palette: mapped equivalents for every light mode color
- Contrast ratio documentation: every foreground/background combination tested

## Acceptance criteria
- WCAG AA minimum (4.5:1) on all text/background combinations
- WCAG AAA (7:1) on body text/background
- Every color has a named token (e.g., --color-primary-500)
- Palette works in both light and dark mode

## References
- Radix Colors: systematic scale generation with accessibility built in
- Tailwind CSS color palette: balanced scales with predictable steps
- Stripe's color system: restrained use of color, lots of neutrals

## Watch out for
- Don't pick a primary that clashes with success green or error red
- Don't make the neutral scale too warm or too cool
- Run the Stark plugin on every combination. Don't trust your eyes for contrast`, deliverable: "Color Palette with accessibility contrast ratios", priority: "urgent", status: "todo", estimatedHours: 1.5, tools: ["Figma", "Stark plugin"], notes: "WCAG AA minimum on all combinations" },
  { identifier: "AC-011", day: 3, phaseIndex: 2, title: "Define typography scale: headings, body, captions, code — web + product", description: `Create a typography system that covers both the marketing website and the product UI. The type scale should be readable, hierarchical, and consistent.

## What to include
- Font selection: primary (headings + body) and mono (code blocks)
- Type scale: hero, h1-h4, body large, body, body small, caption, overline
- For each step: font-size, line-height, letter-spacing, font-weight
- Responsive behavior: how sizes adapt from mobile to desktop
- Paragraph spacing and max line length (65-75 characters)
- Product-specific: data table text, sidebar labels, badge text, tooltip text

## Acceptance criteria
- Clear visual hierarchy (each step looks noticeably different)
- Body text comfortable to read at arm's length on a laptop
- Scale documented in Figma with text styles applied
- All text styles named and organized in Figma's text style panel

## References
- Inter type scale: great for product UI at small sizes
- Plus Jakarta Sans: strong for marketing headings
- Linear's typography: tight, dense, efficient use of space

## Watch out for
- Don't use more than 4 font weights
- Don't set line-height too tight on body text. 1.5-1.7 is the sweet spot
- Don't forget mono font for code snippets and API keys`, deliverable: "Typography System", priority: "urgent", status: "todo", estimatedHours: 1, tools: ["Figma"], notes: "Use Inter or similar system font for product" },
  { identifier: "AC-012", day: 3, phaseIndex: 2, title: "Create iconography style: line weight, corner radius, sizing grid", description: `Define the iconography guidelines and create a starter set of 20 icons for the AutoCrew product and website.

## What to include
- Icon grid: base size (24x24), with 16, 20, 32 variants
- Style rules: line weight, corner radius, cap style
- Starter set (20 icons): dashboard, crew/bot, conversation, contact, analytics, settings, search, filter, add, edit, delete, archive, download, upload, link, calendar, clock, check, warning, info
- Filled vs outline variants
- Color and sizing rules

## Acceptance criteria
- All 20 icons pixel-perfect on the grid at 24x24
- Icons visually consistent (same weight, same feel)
- Exported as SVG components with proper naming
- Usage guidelines documented

## References
- Phosphor Icons: flexible weight system
- Lucide Icons: clean, consistent
- Feather Icons: lightweight, recognizable at small sizes

## Watch out for
- Don't mix icon styles. Pick rounded or square caps and commit
- Don't design at 100% zoom. Always check at actual size
- Don't make icons too detailed — they need to read instantly at small sizes`, deliverable: "Icon Guidelines + starter set (20 icons)", priority: "high", status: "todo", estimatedHours: 1.5, tools: ["Figma", "Phosphor", "Lucide"], notes: "Match brand personality" },
  { identifier: "AC-013", day: 3, phaseIndex: 2, title: "Define illustration/imagery direction: style, do/don't, example mockups", description: `Establish the visual direction for illustrations, imagery, and decorative graphics used across AutoCrew's marketing site and product.

## What to include
- Style decision: 3D rendered vs flat vector vs abstract geometric vs isometric
- 3-5 example mockups in the chosen style
- Moodboard with 10-15 reference images
- Color usage: how illustrations use the brand palette
- Do/don't examples
- Usage guidelines: hero, feature, empty states, onboarding

## Acceptance criteria
- Clear style direction anyone on the team can follow
- At least 3 example illustrations
- Style consistent with brand personality from Day 2
- Direction achievable without a dedicated illustrator

## References
- Linear's illustrations: abstract, geometric, dark background
- Notion's illustrations: hand-drawn, warm, approachable
- Stripe's illustrations: clean 3D renders, technical but polished

## Watch out for
- Don't pick a style requiring custom illustration for every screen
- Don't use generic stock illustrations
- Commit to one direction. Mixing flat and 3D creates inconsistency`, deliverable: "Visual Direction Moodboard", priority: "medium", status: "todo", estimatedHours: 1, tools: ["Figma"], notes: "3D vs flat vs abstract — pick one and commit" },

  // Day 4 — Design System
  { identifier: "AC-014", day: 4, phaseIndex: 3, title: "Set up Figma file structure: pages, frames, naming convention, component library", description: `Create the Figma file architecture that will house the entire AutoCrew design system. A well-organized file saves hours of confusion later.

## What to include
- Cover page: project name, version, last updated, team contacts
- Pages: Cover, Foundations, Components, Layouts, Website, Product screens
- Naming convention document
- Grid setup: 12-column (1280px), 8px baseline grid
- Component organization: category/component-name/variant structure
- Version tracking system

## Acceptance criteria
- Every page has a clear purpose and label
- Naming convention documented and consistent with dev naming
- Grid applied to all artboards
- A new designer could navigate without explanation

## References
- Figma's official file structure best practices
- Uber's Base design system organization
- Shopify's Polaris Figma library structure

## Watch out for
- Don't create too many pages. Fewer, well-organized pages beat 30 scattered ones
- Don't skip the cover page
- Set up auto-layout from the start`, deliverable: "Figma File Architecture", priority: "urgent", status: "todo", estimatedHours: 1, tools: ["Figma"], notes: "Follow Figma best practices for team handoff" },
  { identifier: "AC-015", day: 4, phaseIndex: 3, title: "Build core components: buttons, inputs, dropdowns, modals, tooltips, badges, cards", description: `Build the foundational UI component library in Figma. These components will be reused across every product screen, so quality and completeness matter more than speed.

## What to include
- Buttons: primary, secondary, ghost, destructive. Sizes: sm, md, lg. States: default, hover, active, focus, disabled, loading
- Inputs: text, email, password (show/hide), search, textarea. States: empty, filled, focused, error, disabled
- Dropdowns: single select, multi-select, with search, with groups
- Modals: small (confirm), medium (form), large (detail). Include overlay, close button
- Tooltips: top, right, bottom, left. Max width 240px
- Badges: status, priority, count, removable tag
- Cards: content card, stat card, list item card

## Acceptance criteria
- Every component has ALL states designed (not just default)
- Components use auto-layout with proper constraints
- Naming follows: ComponentName/Variant/State convention
- Colors reference design system tokens, not hardcoded values
- Spacing uses the 4px/8px grid

## References
- shadcn/ui for component API patterns (variants, sizes, states)
- Linear's component density and sizing
- Stripe Dashboard for input and form patterns

## Watch out for
- Don't skip disabled states — devs will need them day one
- Don't forget loading states on buttons and inputs
- Make sure focus rings are visible in both light and dark mode`, deliverable: "Component Library v1 (Figma)", priority: "urgent", status: "todo", estimatedHours: 4, tools: ["Figma"], notes: "Include all states: default, hover, active, disabled, loading, error" },
  { identifier: "AC-016", day: 4, phaseIndex: 3, title: "Build layout components: sidebar nav, top bar, page header, content container", description: `Build the structural layout components that define how every page in AutoCrew is composed. These are the scaffolding all content sits within.

## What to include
- Sidebar navigation: expanded (240px) and collapsed (64px), section groups, states
- Top bar: breadcrumb, page title, action buttons, search trigger
- Page header: title, description, tab bar, filter row
- Content container: max-width, padding, scroll area
- Page templates: list, detail, settings, dashboard
- Responsive behavior at tablet breakpoint

## Acceptance criteria
- Sidebar has all navigation items for AutoCrew
- Layout adapts from 1280px to 768px
- Components use auto-layout
- Active states clearly indicate current page

## References
- Linear's sidebar: clean grouping, subtle hover states
- Stripe Dashboard's top bar: breadcrumbs, clean action area
- Notion's sidebar: drag to resize, section toggles

## Watch out for
- Don't make the sidebar too wide. Content area needs focus
- Don't forget the collapsed sidebar state
- Test with long page titles and navigation labels`, deliverable: "Layout Components", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Support responsive breakpoints" },
  { identifier: "AC-017", day: 4, phaseIndex: 3, title: "Create spacing and grid system: 4px/8px base unit, layout grid, section spacing", description: `Define the spatial system that governs all spacing, padding, margins, and layout grid in AutoCrew.

## What to include
- Base unit: 4px (fine), 8px (standard)
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128
- Layout grid: 12-column, 1280px max-width, 24px gutters
- Component internal spacing rules
- Section spacing: vertical rhythm (48px, 64px, 80px)
- Responsive adjustments for mobile

## Acceptance criteria
- Every spacing value uses a token from the scale
- Grid applied as a reusable style in Figma
- Documentation page showing the scale visually
- No magic numbers — every measurement from the scale

## References
- Tailwind's spacing scale
- Material Design's 8dp grid
- Linear's dense but breathable spacing

## Watch out for
- Don't use odd spacing values (13px, 7px). Stick to the scale
- Don't make mobile spacing identical to desktop. Tighten it
- Show the scale visually, not just as numbers`, deliverable: "Spacing & Grid Spec", priority: "high", status: "todo", estimatedHours: 1, tools: ["Figma"], notes: "Document in design system page" },

  // Day 5 — Website Polish
  { identifier: "AC-018", day: 5, phaseIndex: 4, title: "Redesign homepage with new brand: hero, features, social proof, CTA sections", description: `Redesign the AutoCrew homepage applying the new brand identity, messaging framework, and visual system. This is the first impression for every visitor.

## What to include
- Hero section: primary headline, subheadline, dual CTAs, hero graphic/product screenshot
- Logo bar: trusted-by logos
- Feature grid: 6 key features with icons and descriptions
- Social proof: 2-3 testimonials
- How it works: 3-step process
- Pricing preview with link to full pricing
- Final CTA section
- Desktop (1280px) and mobile (375px) layouts

## Acceptance criteria
- Copy uses the messaging framework from Day 2
- Visual identity from Day 3 fully applied
- Desktop and mobile complete and responsive-ready
- Clear narrative arc: problem > solution > proof > action

## References
- Linear.app: dark, focused, product-forward homepage
- Resend.com: clean SaaS homepage with strong typography
- Stripe.com: explaining complex products simply

## Watch out for
- Don't show too many features. Pick the 6 most compelling
- Don't use a generic hero image. Show the actual product
- Don't forget mobile — more than half of visits will be on phones`, deliverable: "Homepage Hi-Fi (Desktop + Mobile)", priority: "urgent", status: "todo", estimatedHours: 4, tools: ["Figma"], notes: "Apply new TOV, messaging framework, visual identity" },
  { identifier: "AC-019", day: 5, phaseIndex: 4, title: "Design pricing page: tier comparison, FAQ, trust signals", description: `Design a pricing page that clearly communicates AutoCrew's value at each tier and makes the upgrade decision easy.

## What to include
- Tier cards: Free, Pro, Enterprise
- Feature comparison table with checkmarks
- Annual/monthly toggle with savings badge
- FAQ section: 6-8 questions
- Trust signals: money-back guarantee, no credit card required
- CTA buttons per tier

## Acceptance criteria
- Best plan for each persona obvious within 5 seconds
- Comparison table has at least 12 rows
- FAQ answers real objections
- Mobile-friendly (table scrollable or stacked cards)
- "Most popular" badge on recommended tier

## References
- Stripe's pricing: clear tiers, comparison table, FAQ
- Linear's pricing: simple, two options
- Notion's pricing: persona-based recommendations

## Watch out for
- Don't hide important features in lower tiers to upsell
- Don't make the comparison table 30 rows. Group features
- Don't forget "Free forever" messaging if there is a free tier`, deliverable: "Pricing Page Hi-Fi", priority: "high", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Study Stripe/Linear pricing pages for structure" },
  { identifier: "AC-020", day: 5, phaseIndex: 4, title: "Design docs/resource pages: getting started, API docs landing", description: `Design template pages for AutoCrew's documentation and resource center. Scannable, searchable, easy to navigate.

## What to include
- Docs landing: category cards, search bar, popular articles, getting started link
- Getting started layout: step-by-step with code snippets, screenshots, progress indicator
- API docs template: endpoint reference with method badges, parameters, examples
- Sidebar navigation: nested sections, search, current page indicator
- Mobile layout: sidebar collapses

## Acceptance criteria
- Docs feel like part of AutoCrew brand
- Code blocks styled with syntax highlighting
- Navigation clearly shows reader's position
- Search prominently placed

## References
- Stripe Docs: gold standard for documentation design
- Vercel Docs: clean, fast, great sidebar
- Tailwind CSS Docs: excellent search, code examples

## Watch out for
- Don't design for desktop only. Many devs read docs on mobile
- Don't forget copy-to-clipboard on code blocks
- Don't make sidebar navigation too deep. 2-3 levels max`, deliverable: "Docs Page Templates", priority: "medium", status: "todo", estimatedHours: 1.5, tools: ["Figma"], notes: "Clean, scannable layout. Reference Stripe Docs" },

  // Day 6 — Onboarding Flow
  { identifier: "AC-021", day: 6, phaseIndex: 5, title: "Map onboarding flow: signup > welcome > create first crew > embed > first conversation", description: `Map the complete onboarding flow from signup to the user's first successful chatbot conversation. This is the most critical UX — it determines whether users activate or churn.

## What to include
- Full flow: signup > email verification > welcome > business type > use case > create crew > add knowledge base > customize widget > embed > test > success
- Decision points: where can users skip steps?
- Time estimate per step (target: under 15 minutes total)
- Error paths: what if KB upload fails? Embed code doesn't work?
- Minimum viable onboarding: shortest path to value

## Acceptance criteria
- Complete flow diagram in FigJam
- Under 8 required steps total
- Skip points clearly marked
- Error recovery paths documented
- Time estimates add up to under 15 minutes

## References
- Loom's onboarding: value in under 2 minutes
- Notion's onboarding: template selection gets users started fast
- Calendly's onboarding: 3 steps to first meeting link

## Watch out for
- Don't front-load too many choices. Value first, customize later
- Don't require email verification before showing the product
- The "first conversation" moment is the aha moment — flow must lead there directly`, deliverable: "Onboarding Flow Diagram", priority: "urgent", status: "todo", estimatedHours: 1.5, tools: ["FigJam"], notes: "Identify minimum steps to first value moment" },
  { identifier: "AC-022", day: 6, phaseIndex: 5, title: "Design signup/login screens: email, Google SSO, magic link", description: `Design the authentication screens for AutoCrew. Fast, frictionless, and brand-consistent.

## What to include
- Signup: email + password, Google SSO, magic link option
- Login: email + password, Google SSO, forgot password, magic link
- Forgot password: email input, confirmation
- Magic link: email sent, link clicked success
- Email verification: check inbox, resend link
- Error states: wrong password, email exists, expired link, rate limited

## Acceptance criteria
- Signup completable in under 30 seconds
- Google SSO is most prominent option
- Every error state has clear, helpful message
- Inline form validation
- Works on desktop and mobile

## References
- Linear's login: minimal, fast, SSO prominent
- Vercel's auth: clean, dark, multiple methods
- Notion's signup: email-first with SSO option

## Watch out for
- Don't ask for name during signup. Collect during onboarding
- Don't show password requirements before typing. Progressive disclosure
- Don't use CAPTCHA unless seeing actual bot signups`, deliverable: "Auth Screens (4-6 screens)", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Keep it dead simple. One CTA per screen" },
  { identifier: "AC-023", day: 6, phaseIndex: 5, title: "Design welcome/setup wizard: business type, use case selection, crew config", description: `Design the post-signup setup wizard that helps new users configure their first chatbot crew. Bridges signup and first value.

## What to include
- Welcome screen with user's name and explanation of next steps
- Step 1: Business type (card selection)
- Step 2: Primary use case (card selection)
- Step 3: Crew name and basic config
- Step 4: Knowledge base (upload, URL, or skip)
- Progress indicator, skip options, review summary

## Acceptance criteria
- Each step fits one screen without scrolling
- Progress indicator shows position clearly
- Skip available but not visually dominant
- Selections influence default crew configuration

## References
- Notion's onboarding wizard: use case cards, clean layout
- Typeform's setup: one question per screen
- Zapier's onboarding: use case based, recommends templates

## Watch out for
- Don't make every step required
- Don't use dropdowns for 4-6 options. Cards are faster to scan
- Don't skip the review step`, deliverable: "Setup Wizard (4-5 steps)", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma"], notes: "Progress indicator, skip option, contextual tips" },
  { identifier: "AC-024", day: 6, phaseIndex: 5, title: "Design embed/install instructions screen: code snippet, CMS plugins, test mode", description: `Design the screen guiding users through embedding their AutoCrew chatbot on their website. Bridge between setup and live deployment.

## What to include
- Code snippet display with copy button and syntax highlighting
- Platform-specific tabs: HTML, WordPress, Shopify, Webflow, Next.js
- Test mode toggle
- Live preview panel showing widget appearance
- Verification step: "Widget detected on your site!"
- Troubleshooting section

## Acceptance criteria
- Code snippet copyable with one click
- Preview accurately shows chatbot widget
- Platform instructions are genuinely different
- Test mode works without real site embed
- Verification clearly indicates when widget is live

## References
- Intercom's install: platform tabs, copy button, verification
- Google Analytics setup: step-by-step with verification
- Hotjar's installation: video guides per platform

## Watch out for
- Don't assume users know HTML. WordPress/Shopify users need plugin instructions
- Don't make code snippet font too small
- Test mode should feel like the real widget`, deliverable: "Install Guide Screen", priority: "high", status: "todo", estimatedHours: 1.5, tools: ["Figma"], notes: "Show live preview of chatbot on their site" },

  // Day 7 — Dashboard
  { identifier: "AC-025", day: 7, phaseIndex: 6, title: "Design main dashboard: KPI cards, activity feed, crew status, quick actions", description: `Design the main dashboard — first screen after login. Clear overview of what's happening with guidance to next action.

## What to include
- KPI cards: total conversations, leads captured, avg response time, satisfaction score
- Crew status section with status indicators
- Activity feed: recent events
- Quick actions: create crew, view conversations, check analytics
- Time period selector
- Welcome back message
- Empty state for new users

## Acceptance criteria
- Dashboard communicates value in under 3 seconds
- KPI cards show trend indicators (up/down with percentage)
- Activity feed scrollable with relative timestamps
- Responsive: 4-column to 2-column to 1-column on smaller screens

## References
- Stripe Dashboard: clean KPI cards, clear hierarchy
- Linear's dashboard: focused, shows what needs attention
- Vercel Dashboard: deployment status, activity, quick actions

## Watch out for
- Don't show too many metrics. Pick 4-6 that matter most
- Don't make activity feed dominant. KPIs and crew status are more actionable
- Empty dashboard should show CTA to create first crew, not zeros`, deliverable: "Dashboard Home Hi-Fi", priority: "urgent", status: "todo", estimatedHours: 4, tools: ["Figma"], notes: "Show: total conversations, leads captured, response time, satisfaction" },
  { identifier: "AC-026", day: 7, phaseIndex: 6, title: "Design sidebar navigation: crews, conversations, contacts, analytics, settings, billing", description: `Design the primary navigation system. The sidebar is the backbone — users interact with it on every page.

## What to include
- Expanded (240px): logo, section groups, items with icons and labels, user profile
- Collapsed (64px): icon-only with tooltips
- Groups: Main (Dashboard, Crews, Conversations), Insights (Analytics, Contacts), Settings
- States: default, hover, active, with notification badge
- Crew sub-items (expandable)
- Mobile: full-screen drawer

## Acceptance criteria
- Current page always clearly indicated
- Section groups create visual separation
- Collapsed sidebar is usable
- Notification badges on relevant items
- User profile shows avatar, name, settings shortcut

## References
- Linear's sidebar: expandable sections, keyboard navigable
- Notion's sidebar: drag to resize, nested items
- Slack's sidebar: channels list pattern

## Watch out for
- Don't use ambiguous icons. "Conversations" and "Contacts" must be clearly different
- Don't forget hover tooltips on collapsed state
- Test with 10+ crews. Does the sidebar scroll handle it?`, deliverable: "Navigation System", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Collapsible sidebar, active states, section grouping" },
  { identifier: "AC-027", day: 7, phaseIndex: 6, title: "Design empty states for all key screens: no crews, no conversations, no data", description: `Design empty states for every major screen. Empty states are the first experience for new users — they should educate and guide.

## What to include
- Dashboard, Crew list, Conversations, Analytics, Contacts, Team settings
- Each: illustration/icon, headline, description, primary CTA button
- 6-8 unique empty states

## Acceptance criteria
- Every empty state has a clear action
- Illustrations match visual direction from Day 3
- CTAs are contextual (specific to the action needed)
- Consistent layout pattern across all empty states

## References
- Notion's empty states: template suggestions, contextual tips
- GitHub's empty states: illustration, headline, CTA
- Slack's empty states: explain feature, guide to action

## Watch out for
- Don't use "No data" as a heading
- Don't use the same illustration everywhere
- New user vs returning user empty states should feel different`, deliverable: "Empty State Designs (6-8)", priority: "high", status: "todo", estimatedHours: 1.5, tools: ["Figma"], notes: "Each empty state should guide user to take action" },

  // Day 8 — Crew Management
  { identifier: "AC-028", day: 8, phaseIndex: 7, title: "Design crew list view: card/table toggle, status indicators, quick actions", description: `Design the crew list page for managing all AI chatbot crews. Support card and table views.

## What to include
- Card view: name, status badge, conversations count, last active
- Table view: columns for name, status, type, conversations, response time, actions
- View toggle (persisted)
- Status indicators: active (green), draft (gray), paused (amber), error (red)
- Quick actions: edit, duplicate, pause/activate, delete
- Search, filter, sort
- "Create new crew" button

## Acceptance criteria
- Both views show same information in different layouts
- Status immediately scannable
- Quick actions via context menu and hover
- Works with 1 crew and 20 crews

## References
- Vercel's project list: card view with status
- Linear's project list: clean table with inline status
- Notion's database views: card and table toggle

## Watch out for
- Don't show every column in table view. Default to the 5 most useful
- Don't make delete single-click. Always confirm
- "Create new crew" should be prominent even with many crews`, deliverable: "Crew List Page", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Show: name, type, status, conversations count, last active" },
  { identifier: "AC-029", day: 8, phaseIndex: 7, title: "Design crew detail/config: settings tabs, knowledge base upload, prompt editor, test chat", description: `Design the crew detail page — the control center for a single chatbot. Configure behavior, knowledge, appearance, and test responses.

## What to include
- Tabs: Overview, Knowledge Base, Settings, Appearance, Test, Analytics
- Overview: name, description, status toggle, quick stats, recent conversations
- Knowledge Base: files, URLs, manual entries, processing status
- Settings: greeting, response style, fallback behavior, handoff rules
- Appearance: widget color, position, avatar, custom CSS
- Test: live chat to test responses
- Analytics: conversations over time, common questions, satisfaction

## Acceptance criteria
- Tabs clearly labeled with active state
- Knowledge Base shows processing status per source
- Settings use explicit Save/Cancel (not auto-save)
- Test chat feels like the real widget

## References
- Intercom's bot builder: configuration tabs, KB management
- ChatGPT's custom GPT editor: instructions, knowledge, capabilities tabs
- Stripe's product detail: tabbed interface, clean forms

## Watch out for
- Don't cram all settings into one tab
- Don't auto-save without user intent. Use Save/Cancel buttons
- Test tab should match embedded widget styling (WYSIWYG)`, deliverable: "Crew Detail Page (5-6 tabs)", priority: "urgent", status: "todo", estimatedHours: 4, tools: ["Figma"], notes: "Tabs: Overview, Knowledge Base, Settings, Appearance, Test, Analytics" },
  { identifier: "AC-030", day: 8, phaseIndex: 7, title: "Design knowledge base management: file upload, URL scraping, manual entry, status", description: `Design the knowledge base UI where users teach their crew what to know. The KB drives response accuracy, so this UI needs to be clear and trustworthy.

## What to include
- Source types: file upload (PDF, DOCX, TXT), URL scraping, manual text entry
- File upload: drag-and-drop, type indicators, size limits, bulk upload
- URL source: paste URL, depth selector, re-crawl schedule
- Manual entry: title + rich text editor
- Source list with status, type, size, last synced, actions
- Processing status: queued, processing (progress), ready, error
- Search within KB, storage usage indicator

## Acceptance criteria
- Upload feedback is immediate (progress bar)
- Error states are actionable
- Users can see exactly what's in their KB
- Re-sync available for URL sources
- Bulk actions: delete multiple, re-sync multiple

## References
- ChatGPT Knowledge Upload: simple drag-drop
- Notion's file handling: clean upload, inline preview
- Google Drive's upload: progress tracking

## Watch out for
- Don't hide processing status. Users need to know if KB is ready
- Don't allow going live with zero KB sources
- Don't hide the search. Users will want to verify "does my crew know about X?"  `, deliverable: "Knowledge Base UI", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Show processing status, source list, search within KB" },

  // Day 9 — Analytics & Conversations
  { identifier: "AC-031", day: 9, phaseIndex: 8, title: "Design analytics dashboard: charts, date range picker, export, key metrics", description: `Design the analytics dashboard giving users insight into crew performance. Communicate trends and actionable data, not just raw numbers.

## What to include
- KPI cards: conversations, resolution rate, avg response time, CSAT, leads
- Charts: conversations over time, by crew, common topics, satisfaction trend, peak hours heatmap
- Date range picker: today, 7d, 30d, 90d, custom
- Comparison mode: compare to previous period
- Export: CSV, PDF report
- Filter by crew

## Acceptance criteria
- Loads with sensible defaults (last 7 days, all crews)
- Charts use design system colors
- Trend indicators show improvement/decline
- Mobile: charts scrollable and readable

## References
- Mixpanel: chart layouts, date picker patterns
- Stripe Dashboard analytics: line charts, comparisons
- Amplitude: funnel and retention patterns

## Watch out for
- Don't show more than 6 charts on one page
- Don't use pie charts. Use horizontal bars for proportional data
- Don't forget "no data" state for new accounts`, deliverable: "Analytics Page Hi-Fi", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma"], notes: "Metrics: conversations, resolution rate, avg response time, satisfaction, leads" },
  { identifier: "AC-032", day: 9, phaseIndex: 8, title: "Design conversation list and detail view: filters, search, transcript, sentiment tags", description: `Design the conversation management system for reviewing, searching, and analyzing all chatbot conversations.

## What to include
- List view: customer name, crew, status (open/resolved/handed off), sentiment, timestamp, preview
- Filters: status, crew, sentiment, date, tag
- Search: full-text across transcripts
- Detail view: transcript, customer info sidebar, sentiment tags, notes, handoff option
- Bulk actions: mark resolved, tag, export, delete
- Real-time indicator for active conversations

## Acceptance criteria
- List is scannable (status and sentiment visible without clicking)
- Transcript clearly distinguishes customer vs crew messages
- Customer info sidebar shows context: name, email, previous conversations
- Handoff flow is clear and reversible

## References
- Intercom's inbox: conversation list with rich previews
- Zendesk's ticket view: transcript with sidebar
- Gmail's threading: clean, scannable, keyboard navigable

## Watch out for
- Don't show raw AI scores for sentiment. Use human-readable labels
- Don't make transcript a wall of text. Visual separation matters
- Don't forget the "human handoff" indicator`, deliverable: "Conversations UI", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma"], notes: "Include: human handoff indicator, lead flag, sentiment score" },
  { identifier: "AC-033", day: 9, phaseIndex: 8, title: "Design contacts/leads list: table with filters, lead detail card, export", description: `Design a CRM-lite contacts page for viewing and managing leads captured by chatbot crews.

## What to include
- Table: name, email, source crew, lead score, conversation count, first/last seen, status
- Lead detail card (slide-over): contact info, conversations, notes, tags, score breakdown
- Filters: score, source crew, status, date
- Sort: score, date, conversations count
- Export: CSV of filtered leads
- Lead score visualization (1-100 with color)

## Acceptance criteria
- Table performant with 100+ rows
- Lead score immediately visible and interpretable
- Clicking a lead opens detail without losing table position
- Export respects current filters

## References
- HubSpot CRM: contact table, filters, detail sidebar
- Stripe's customer list: clean table, filterable
- Linear's issue list: fast table with inline actions

## Watch out for
- Don't over-design lead score. Simple number with color is clearest
- Don't show every possible column. Let users choose
- Don't forget the empty state`, deliverable: "Contacts/Leads Page", priority: "high", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "CRM-lite view. Show lead score, source crew, conversation history" },

  // Day 10 — Settings & Polish
  { identifier: "AC-034", day: 10, phaseIndex: 9, title: "Design settings pages: account, team, billing, integrations, API keys, notifications", description: `Design the complete settings section. Not glamorous but used by every paying customer. Clear, organized, thorough.

## What to include
- Account: name, email, avatar, password, 2FA, delete account
- Team: member list, invite, roles, remove member
- Billing: current plan, usage meters, upgrade/downgrade, payment, invoices
- Integrations: Slack, Zapier, HubSpot — connected status
- API Keys: list, create, revoke, usage stats, copy
- Notifications: email and in-app preferences per event type
- Consistent layout with per-section save buttons

## Acceptance criteria
- Settings grouped logically with sidebar/tab navigation
- Destructive actions require confirmation
- Changes saved per-section
- Current plan and usage visible at a glance

## References
- GitHub Settings: well-organized, danger zones at bottom
- Stripe Dashboard Settings: clean forms, section-based saving
- Linear Settings: minimal, grouped, focused

## Watch out for
- Don't put billing and account deletion on the same page
- Don't use toggles for settings needing a Save action
- Don't forget loading states for API key generation`, deliverable: "Settings Pages (6 screens)", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma"], notes: "Organize in clear sections. Show current plan usage" },
  { identifier: "AC-035", day: 10, phaseIndex: 9, title: "Design billing/upgrade flow: plan comparison, checkout, payment confirmation", description: `Design the billing upgrade flow from current plan to higher tier. Directly impacts revenue — smooth and persuasive.

## What to include
- Current plan card with usage meters
- Plan comparison: side-by-side with highlighted differences
- Checkout: payment method, coupon code, billing address, summary
- Confirmation: success screen, what changed, next steps
- Downgrade flow: what they'll lose, retention offer
- Overage warning: approaching limits alert

## Acceptance criteria
- Users understand upgrade value within 5 seconds
- Checkout has inline validation and feels secure
- Confirmation clear about billing start and next charge
- Downgrade communicates lost features
- Usage meters show current vs limit

## References
- Stripe's billing: clean checkout, clear summaries
- Linear's upgrade: minimal steps, clear comparison
- Notion's plan change: side-by-side, instant switch

## Watch out for
- Don't hide the price. Show clearly with billing frequency
- Don't make downgrading impossible to find
- Include usage meters that update in real-time`, deliverable: "Billing Flow (3-4 screens)", priority: "high", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Include usage meters, overage warnings" },
  { identifier: "AC-036", day: 10, phaseIndex: 9, title: "Design error states, loading states, confirmation dialogs, toast notifications", description: `Design system-level UI states that appear across the product. These moments between actions determine whether the product feels polished or fragile.

## What to include
- Error pages: 404, 500, 403, timeout, offline
- Loading states: skeleton screens for all major page types
- Confirmation dialogs: delete, destructive actions, unsaved changes
- Toast notifications: success, error, warning, info. Top-right, auto-dismiss 5s
- Progress indicators: linear (upload), circular (processing), indeterminate
- Permission denied state

## Acceptance criteria
- Every error page has a helpful action
- Skeletons match loaded page layout
- Toasts don't stack infinitely (max 3 visible)
- Confirmations clearly state consequences
- Loading feels fast (skeletons, not spinners)

## References
- GitHub's 404: friendly, on-brand
- Linear's skeleton screens: match layout, subtle animation
- Stripe's toasts: clean, stacked, auto-dismiss

## Watch out for
- Don't use spinners. Skeleton screens are always better
- Don't use same error page for every error. 404 and 500 should differ
- Don't make toasts too large`, deliverable: "System State Library", priority: "high", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Cover: 404, 500, timeout, offline, permission denied" },
  { identifier: "AC-037", day: 10, phaseIndex: 9, title: "Design email templates: welcome, invite, weekly digest, usage alert, password reset", description: `Design 5 core email templates extending the brand beyond the product UI.

## What to include
- Welcome: after signup, introduce AutoCrew, CTA to create first crew
- Team invite: explains AutoCrew, CTA to accept
- Weekly digest: 7-day summary, CTA to view analytics
- Usage alert: approaching limits, CTA to upgrade
- Password reset: link, security note, expiry
- Base template: header (logo), body, footer (unsubscribe, social)
- Mobile-first (320px)

## Acceptance criteria
- Brand colors, fonts (web-safe fallbacks), and TOV applied
- Each email has exactly one primary CTA
- Renders in Gmail, Apple Mail, Outlook
- Unsubscribe link in every email
- Under 100KB total

## References
- Stripe's transactional emails: clean, minimal, one CTA
- Linear's notifications: dark theme, concise
- Notion's digest: summary cards, clear metrics

## Watch out for
- Don't use custom fonts. Use system-safe stacks
- Don't embed large images. Use background colors and text
- Don't forget dark mode email support`, deliverable: "Email Template Designs (5)", priority: "medium", status: "todo", estimatedHours: 1.5, tools: ["Figma"], notes: "Match brand. Mobile-first" },

  // Day 11 — Prototype
  { identifier: "AC-038", day: 11, phaseIndex: 10, title: "Build interactive prototype: onboarding flow (signup to first crew live)", description: `Build a clickable Figma prototype of the complete onboarding experience for stakeholder demos and usability testing.

## What to include
- Full flow: landing CTA > signup > welcome > wizard steps > embed > first conversation > success
- Interactive: button clicks, tab switches, form focus, progress advancement
- Smart animate transitions between steps
- Happy path only

## Acceptance criteria
- Walk through start to finish without getting stuck
- Every interactive element responds to click
- Transitions smooth and intentional
- Total flow under 3 minutes to click through
- Shareable via Figma prototype link

## References
- Figma prototyping best practices
- Apple HIG prototype examples
- Linear/Notion product demos for quality bar

## Watch out for
- Don't over-animate. Subtle slides and fades only
- Don't forget to connect every screen. One dead-end ruins the demo
- Test on phone screen too`, deliverable: "Figma Prototype - Onboarding", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma Prototyping"], notes: "Click-through for stakeholder demo" },
  { identifier: "AC-039", day: 11, phaseIndex: 10, title: "Build interactive prototype: core dashboard loop (dashboard > crew > conversation)", description: `Build a clickable prototype showing the core product loop: dashboard to crew management to conversations and back.

## What to include
- Dashboard > crew card > crew detail > Knowledge Base tab > overview > conversation notification > conversation detail > back to dashboard
- Sidebar navigation working across pages
- Tab switching on crew detail
- Modal interactions
- Status change: marking conversation resolved

## Acceptance criteria
- Covers the daily-use loop a power user would follow
- Sidebar navigation works across all main pages
- At least 3 page transitions connected
- 2-3 minutes to walk through

## References
- Linear's product demo flow
- Figma prototype component interactions
- SaaS product demos for pacing

## Watch out for
- Don't try to prototype every feature. Focus on the most-used loop
- Don't forget back-navigation
- Label prototype entry points clearly`, deliverable: "Figma Prototype - Dashboard", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma Prototyping"], notes: "Show key happy paths" },
  { identifier: "AC-040", day: 11, phaseIndex: 10, title: "Record Loom walkthrough of both prototypes for async review", description: `Record two Loom video walkthroughs narrating design decisions behind both prototypes. Serves as async design review and stakeholder communication.

## What to include
- Video 1 (Onboarding, 5-8 min): walk through prototype, narrate decisions, call out feedback areas
- Video 2 (Dashboard, 5-8 min): walk through loop, explain navigation choices, data layout decisions
- Context first (problem this solves), flow, end with open questions
- Cursor on actual prototype (clicking through, not static screens)

## Acceptance criteria
- 5-8 minutes each (not 20+ minute rambles)
- Clear audio, no background noise
- Prototype interactions shown live
- Design rationale explained for 5+ key decisions per video
- End with 2-3 specific questions for stakeholders

## References
- Loom best practices for design reviews
- Design team async review patterns

## Watch out for
- Don't script word-for-word. Conversational is better
- Don't speed through. Pause on key screens
- Share prototype link in Loom description`, deliverable: "2 Loom Videos (5-8 min each)", priority: "high", status: "todo", estimatedHours: 1.5, tools: ["Loom"], notes: "Narrate design decisions and rationale" },

  // Day 12 — Handoff
  { identifier: "AC-041", day: 12, phaseIndex: 11, title: "Prepare design specs: spacing, colors, component props, responsive breakpoints", description: `Annotate all product screens with technical specs developers need to implement accurately.

## What to include
- Spacing: padding, margins, gaps (using token names)
- Colors: background, text, border, accent (CSS variable names)
- Component properties: variant, size, state per instance
- Responsive behavior at each breakpoint
- Interaction annotations: hover, click, transition durations
- Typography: font, weight, size, line-height per element
- Z-index layering for modals, dropdowns, toasts

## Acceptance criteria
- Every screen has annotations
- Annotations use token names, not raw values
- Responsive breakpoints documented visually
- Figma Dev Mode enabled and organized
- A developer could implement any screen without asking questions

## References
- Figma Dev Mode documentation
- Shopify's design-to-dev handoff patterns
- Zeplin-style annotation approaches

## Watch out for
- Don't clutter the design with annotations. Use separate layer or Dev Mode
- Don't assume devs will check every page. Highlight non-obvious specs
- Don't forget interaction specs. Static specs miss hover, transitions, animations`, deliverable: "Dev Handoff Specs (Figma Dev Mode)", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma Dev Mode"], notes: "Annotate complex interactions" },
  { identifier: "AC-042", day: 12, phaseIndex: 11, title: "Create design-to-dev documentation: component inventory, interaction patterns, edge cases", description: `Write comprehensive handoff documentation giving developers everything beyond what Figma annotations provide.

## What to include
- Component inventory: all components, variants, props, when to use each
- Interaction patterns: dropdown open, modal animate, sidebar collapse, toast stack
- Edge cases: long text, large lists, missing images, slow connections
- Build order with dependencies
- Known technical constraints and suggested approaches
- Data requirements per page
- Animation specs: durations, easing, triggers

## Acceptance criteria
- Covers every page
- Component inventory matches Figma library 1:1
- Edge cases illustrated with mockups
- Build order has clear dependencies
- A new developer could onboard using only this document

## References
- Figma's design-to-development docs
- Well-documented design systems (Polaris, Carbon)
- Notion's engineering handoff

## Watch out for
- Don't write a 50-page novel. Use tables, lists, screenshots. Developers skim
- Don't assume top-to-bottom reading. Make it searchable
- Document what NOT to build (v2 features, scope limits)`, deliverable: "Design Handoff Doc", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Notion", "Figma"], notes: "Include: what to build first, dependencies, known tech constraints" },
  { identifier: "AC-043", day: 12, phaseIndex: 11, title: "Export all assets: icons (SVG), illustrations, favicons, OG images, app icons", description: `Export every visual asset from Figma in correct formats and sizes for web development.

## What to include
- Icons: individual SVGs, optimized (SVGO), consistent naming
- Logo: SVG (all variants), PNG (1x, 2x, 3x)
- Favicon: ico (16, 32), apple-touch (180), android-chrome (192, 512)
- OG images: default (1200x630), per-page if different
- Illustrations: SVG for vector, PNG/WebP for raster at 2x
- Social: profile picture, banner for Twitter/LinkedIn

## Acceptance criteria
- SVGs clean (no unnecessary groups, no embedded fonts)
- Files in folders: /icons, /logo, /favicon, /og, /illustrations
- Correct size and format for each use case
- Under 5MB total
- README listing what's included

## References
- Figma export best practices
- RealFaviconGenerator for favicon packages
- SVGO for optimization

## Watch out for
- Don't export SVGs with embedded raster images
- Flatten complex shapes before exporting
- Don't export at 1x for high-DPI screens. Minimum 2x for raster`, deliverable: "Asset Export Package", priority: "high", status: "todo", estimatedHours: 1.5, tools: ["Figma"], notes: "Organize in folders by type and size" },
  { identifier: "AC-044", day: 12, phaseIndex: 11, title: "Write frontend component naming map: design names to code names", description: `Create a mapping table translating Figma component names to frontend code component names.

## What to include
- Columns: Figma name, code name, file path, props/variants, notes
- All components: buttons, inputs, modals, cards, badges, navigation, layout, page-specific
- Variant mapping: Figma variants to code props
- Icon name mapping
- Color token mapping: Figma styles to CSS variables
- Typography mapping: text styles to CSS classes

## Acceptance criteria
- Every Figma component has a corresponding code name
- Variant mapping is explicit
- Sortable/filterable spreadsheet
- No ambiguous names

## References
- Design system component docs (Material UI, shadcn)
- Figma-to-React naming guides
- Tailwind CSS class naming

## Watch out for
- Don't use different naming conventions without documenting translation
- Don't forget compound components (DropdownMenu + DropdownItem)
- Update as components are added during development`, deliverable: "Component Mapping Table", priority: "medium", status: "todo", estimatedHours: 1, tools: ["Google Sheets"], notes: "Prevents miscommunication during build" },

  // Day 13 — Comms Strategy
  { identifier: "AC-045", day: 13, phaseIndex: 12, title: "Write website copy: homepage, pricing, about, docs landing (final polished versions)", description: `Write final, polished copy for all AutoCrew website pages applying the messaging framework and TOV into production-ready text.

## What to include
- Homepage: hero headline + sub, feature descriptions (6), social proof, how-it-works, final CTA
- Pricing: tier names, descriptions, feature list, FAQ (6-8)
- About: company story, mission, founder bio
- Docs landing: section headings, getting started intro
- Meta: page titles, descriptions (150-160 chars) per page
- Microcopy: button labels, form labels, success/error messages

## Acceptance criteria
- All copy follows TOV guidelines from Day 2
- Headlines use messaging framework hierarchy
- Unique meta title and description per page
- Final quality (not "polish later" drafts)
- Zero lorem ipsum

## References
- Stripe's website copy: precision meets clarity
- Linear's marketing: opinionated, concise
- Vercel's copy: developer-friendly, benefit-led

## Watch out for
- Don't write long paragraphs. Web copy should be scannable
- Don't forget meta descriptions. They appear in Google results
- Read all copy out loud. If it sounds robotic, rewrite it`, deliverable: "Website Copy Deck", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Google Docs"], notes: "Apply tone of voice guidelines from Day 2" },
  { identifier: "AC-046", day: 13, phaseIndex: 12, title: "Write in-app microcopy: tooltips, empty states, error messages, onboarding steps", description: `Write every piece of microcopy inside the AutoCrew product. Microcopy is the smallest unit of UX writing — often the most impactful.

## What to include
- Tooltips: every icon button and non-obvious element (40+)
- Empty states: headline + description + CTA per screen (8+)
- Error messages: form validation, API errors, permissions, network (20+)
- Success messages: after key actions (10+)
- Onboarding copy: welcome, wizard headers, descriptions, skip labels
- Confirmation dialogs: delete, destructive warnings (5+)

## Acceptance criteria
- Follows TOV guidelines
- Error messages explain what happened AND what to do
- Tooltips under 10 words each
- All copy in a spreadsheet by screen and element

## References
- Stripe's error messages: specific, actionable
- Slack's microcopy: friendly, brief, helpful
- Mailchimp's Content Style Guide

## Watch out for
- Don't write "Oops!" in error messages. Be direct and helpful
- Don't write tooltips that repeat the button label. Add context
- Max 2 lines per element. If more, it's not micro`, deliverable: "Microcopy Library (spreadsheet)", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Google Sheets"], notes: "Max 2 lines per message. Be helpful not clever" },
  { identifier: "AC-047", day: 13, phaseIndex: 12, title: "Create content calendar: launch sequence (pre-launch, launch day, post-launch)", description: `Plan the content and communications strategy for AutoCrew's launch covering 2 weeks around launch day.

## What to include
- Pre-launch (Week -1): teasers, build-in-public updates, beta signup
- Launch day: Product Hunt, Twitter/X thread, LinkedIn, email blast, blog post
- Post-launch (Week +1): follow-up posts, customer story, feature spotlight
- Per entry: date, channel, content type, headline, CTA, owner, status
- Channel strategy: what works on each platform

## Acceptance criteria
- 14 days covered (7 pre, launch day, 6 post)
- At least 2 pieces per day during launch week
- Each piece has a clear CTA
- Product Hunt plan includes tagline, description, maker comment

## References
- Product Hunt launch playbooks from Loom, Notion
- Buffer's social calendar templates
- Indie hacker launch post-mortems

## Watch out for
- Don't post same content on every channel. Adapt per platform
- Don't forget to prepare assets in advance
- Don't launch on Friday. Tuesday/Wednesday mornings get most PH traction`, deliverable: "Content Calendar (2-week plan)", priority: "high", status: "todo", estimatedHours: 1.5, tools: ["Google Sheets", "Notion"], notes: "Channels: Twitter/X, LinkedIn, Product Hunt, email" },
  { identifier: "AC-048", day: 13, phaseIndex: 12, title: "Write email sequences: onboarding drip (5 emails), re-engagement (3 emails)", description: `Write two automated email sequences: onboarding (5 emails) and re-engagement (3 emails).

## What to include
- Onboarding (5 over 14 days): Welcome (Day 0), KB feature (Day 2), Social proof (Day 5), Analytics feature (Day 8), Check-in + upgrade (Day 14)
- Re-engagement (3 over 10 days): We miss you (Day 0), Untried feature (Day 4), Final nudge + offer (Day 10)
- Per email: subject line, preview text (40-90 chars), body, CTA button text, CTA link

## Acceptance criteria
- Each email has one specific goal and one CTA
- Subject lines under 50 characters
- Preview text complements (not repeats) subject
- Onboarding tells a story (not random feature dumps)
- Re-engagement is empathetic, not pushy

## References
- Really Good Emails for SaaS onboarding
- Customer.io best practices
- Intercom's onboarding email teardowns

## Watch out for
- Don't send 5 emails in 5 days. Space out: Days 0, 2, 5, 8, 14
- Don't use "just checking in" as subject. Signals no value
- Exclude active users from re-engagement`, deliverable: "Email Copy Deck", priority: "high", status: "todo", estimatedHours: 1.5, tools: ["Google Docs"], notes: "Subject lines, preview text, body, CTA for each" },

  // Day 14 — Final Delivery
  { identifier: "AC-049", day: 14, phaseIndex: 13, title: "Full design QA: consistency check across all screens, component usage, spacing, colors", description: `Full QA pass across every screen. Ensures design system applied consistently and nothing slipped through.

## What to include
- Component usage: all buttons using components (not detached copies)
- Colors: every value references a design system token
- Spacing: all padding/margins use the scale
- Typography: all text uses text styles
- Icons: all from the icon set at correct size
- Layer naming: meaningful names, not "Frame 243"
- Auto-layout: applied where appropriate
- Consistency: same patterns across similar screens

## Acceptance criteria
- Zero detached components
- Zero hardcoded colors
- Zero unlabeled frames in top 2 levels
- QA findings in a spreadsheet with screen, issue, severity, fix status

## References
- Figma plugins: Similayer, Design Lint
- Shopify Polaris audit checklists
- Nielsen's consistency heuristic applied to your own file

## Watch out for
- Don't QA the whole file at once. Go page by page
- Don't skip marketing pages
- Fix issues as you find them`, deliverable: "QA Checklist (completed)", priority: "urgent", status: "todo", estimatedHours: 2, tools: ["Figma"], notes: "Check every screen against design system" },
  { identifier: "AC-050", day: 14, phaseIndex: 13, title: "Accessibility audit: contrast ratios, focus states, screen reader annotations", description: `Accessibility audit ensuring AutoCrew meets WCAG 2.1 AA. Not optional — legal requirement in many markets and impacts usability for everyone.

## What to include
- Contrast: every text/background meets 4.5:1 (body) or 3:1 (large text)
- Focus states: visible on every interactive element
- Touch targets: 44x44px minimum on mobile
- Screen reader: alt text, ARIA labels, heading hierarchy
- Color-only: no info conveyed by color alone
- Keyboard nav: logical tab sequence
- Motion: respect prefers-reduced-motion

## Acceptance criteria
- Every text/background tested and documented
- No contrast failures below AA
- Focus states on all interactive components
- Heading hierarchy semantic and sequential
- Annotations added to Figma for devs

## References
- Stark Figma plugin for contrast checking
- axe DevTools for runtime testing
- WCAG 2.1 AA checklist (W3C)

## Watch out for
- Don't skip dark mode. Different contrast issues
- Don't assume "looks accessible" means it is. Use tools, trust numbers
- Test with color blindness simulation`, deliverable: "Accessibility Report", priority: "urgent", status: "todo", estimatedHours: 1.5, tools: ["Stark", "axe DevTools"], notes: "WCAG 2.1 AA as minimum standard" },
  { identifier: "AC-051", day: 14, phaseIndex: 13, title: "Build case study presentation: problem, process, decisions, outcomes, next steps", description: `Create a portfolio-ready case study presentation telling the AutoCrew design sprint story.

## What to include
- Cover, problem statement (2 slides), research findings (2), brand strategy (2), design system (3), product UI showcase (4), website redesign (2), key metrics, learnings, next steps
- Each slide: visual-first, minimal text, clear narrative
- Before/after comparisons where applicable
- 15-20 slides total

## Acceptance criteria
- Every slide has a clear point
- Design decisions explained, not just shown
- Presentation stands alone without narration
- Exported as PDF and source file

## References
- Behance case studies by top UX agencies
- Simon Pan's case study structure
- Google Design sprint case studies

## Watch out for
- Don't just show final screens. Show process: sketches, iterations, trade-offs
- Don't use tiny text. If unreadable on projector, it's too small
- Don't skip "what I'd do differently" — shows self-awareness`, deliverable: "Case Study Deck (15-20 slides)", priority: "urgent", status: "todo", estimatedHours: 3, tools: ["Figma", "Keynote"], notes: "Portfolio-ready. Show before/after where possible" },
  { identifier: "AC-052", day: 14, phaseIndex: 13, title: "Organize Figma file: clean layers, remove unused, add cover pages, version tag", description: `Clean up and organize the Figma file for long-term maintenance and handoff.

## What to include
- Cover page: update version, date, status
- Delete unused pages, frames, components
- Name every layer in top 2-3 levels meaningfully
- Collapse all frames
- Lock completed pages
- Add page descriptions
- Version tag: "v1.0 — Sprint Complete"
- Archive working/draft pages
- Verify all components from library

## Acceptance criteria
- Anyone can understand organization without explanation
- No unused or orphaned frames
- All layers named in top 3 levels
- Cover shows version, date, status
- File loads in under 5 seconds

## References
- Figma file organization best practices
- Well-organized community files for reference

## Watch out for
- Don't delete working files someone might need. Archive them
- Don't rename components used in prototypes (breaks links)
- Update the version tag`, deliverable: "Final Figma File (production-ready)", priority: "urgent", status: "todo", estimatedHours: 1.5, tools: ["Figma"], notes: "Anyone should be able to navigate this file cold" },
];

// ============================================================
// DELIVERABLES (50 items)
// ============================================================
interface DeliverableSeed {
  name: string;
  category: string;
  format: string;
  dayDue: number;
  phaseIndex: number;
}

const DELIVERABLES: DeliverableSeed[] = [
  // Research
  { name: "Competitor Analysis (6 products)", category: "Research", format: "FigJam / Figma", dayDue: 1, phaseIndex: 0 },
  { name: "Heuristic Audit Report", category: "Research", format: "Figma / PDF", dayDue: 1, phaseIndex: 0 },
  { name: "User Personas (3)", category: "Research", format: "Figma", dayDue: 1, phaseIndex: 0 },
  { name: "User Journey Map", category: "Research", format: "FigJam", dayDue: 1, phaseIndex: 0 },

  // Brand
  { name: "Brand Strategy 1-Pager", category: "Brand", format: "Google Docs / Notion", dayDue: 2, phaseIndex: 1 },
  { name: "Tone of Voice Guidelines", category: "Brand", format: "Google Docs / Figma", dayDue: 2, phaseIndex: 1 },
  { name: "Messaging Framework / Matrix", category: "Brand", format: "Google Sheets", dayDue: 2, phaseIndex: 1 },
  { name: "Product Taxonomy / Naming", category: "Brand", format: "Notion", dayDue: 2, phaseIndex: 1 },
  { name: "Logo System (all variations)", category: "Brand", format: "Figma + SVG exports", dayDue: 3, phaseIndex: 2 },
  { name: "Color Palette (with contrast ratios)", category: "Brand", format: "Figma", dayDue: 3, phaseIndex: 2 },
  { name: "Typography Scale", category: "Brand", format: "Figma", dayDue: 3, phaseIndex: 2 },
  { name: "Iconography Set (20 icons)", category: "Brand", format: "Figma + SVG", dayDue: 3, phaseIndex: 2 },
  { name: "Visual Direction Moodboard", category: "Brand", format: "Figma", dayDue: 3, phaseIndex: 2 },

  // Design System
  { name: "Figma File Architecture", category: "Design System", format: "Figma", dayDue: 4, phaseIndex: 3 },
  { name: "Core Component Library", category: "Design System", format: "Figma", dayDue: 4, phaseIndex: 3 },
  { name: "Layout Components", category: "Design System", format: "Figma", dayDue: 4, phaseIndex: 3 },
  { name: "Spacing & Grid System", category: "Design System", format: "Figma", dayDue: 4, phaseIndex: 3 },

  // Website
  { name: "Homepage Hi-Fi (Desktop + Mobile)", category: "Website", format: "Figma", dayDue: 5, phaseIndex: 4 },
  { name: "Pricing Page", category: "Website", format: "Figma", dayDue: 5, phaseIndex: 4 },
  { name: "Docs Page Template", category: "Website", format: "Figma", dayDue: 5, phaseIndex: 4 },
  { name: "Website Copy (all pages)", category: "Website", format: "Google Docs", dayDue: 13, phaseIndex: 12 },

  // Product — Onboarding
  { name: "Onboarding Flow Diagram", category: "Product - Onboarding", format: "FigJam", dayDue: 6, phaseIndex: 5 },
  { name: "Auth Screens (4-6)", category: "Product - Onboarding", format: "Figma", dayDue: 6, phaseIndex: 5 },
  { name: "Setup Wizard (4-5 steps)", category: "Product - Onboarding", format: "Figma", dayDue: 6, phaseIndex: 5 },
  { name: "Embed/Install Guide", category: "Product - Onboarding", format: "Figma", dayDue: 6, phaseIndex: 5 },

  // Product — Dashboard
  { name: "Dashboard Home", category: "Product - Dashboard", format: "Figma", dayDue: 7, phaseIndex: 6 },
  { name: "Navigation System", category: "Product - Dashboard", format: "Figma", dayDue: 7, phaseIndex: 6 },
  { name: "Empty States (6-8)", category: "Product - Dashboard", format: "Figma", dayDue: 7, phaseIndex: 6 },

  // Product — Crew Mgmt
  { name: "Crew List Page", category: "Product - Crew Mgmt", format: "Figma", dayDue: 8, phaseIndex: 7 },
  { name: "Crew Detail Page (6 tabs)", category: "Product - Crew Mgmt", format: "Figma", dayDue: 8, phaseIndex: 7 },
  { name: "Knowledge Base UI", category: "Product - Crew Mgmt", format: "Figma", dayDue: 8, phaseIndex: 7 },

  // Product — Analytics
  { name: "Analytics Dashboard", category: "Product - Analytics", format: "Figma", dayDue: 9, phaseIndex: 8 },
  { name: "Conversation List + Detail", category: "Product - Analytics", format: "Figma", dayDue: 9, phaseIndex: 8 },
  { name: "Contacts/Leads Page", category: "Product - Analytics", format: "Figma", dayDue: 9, phaseIndex: 8 },

  // Product — Settings
  { name: "Settings Pages (6 screens)", category: "Product - Settings", format: "Figma", dayDue: 10, phaseIndex: 9 },
  { name: "Billing/Upgrade Flow", category: "Product - Settings", format: "Figma", dayDue: 10, phaseIndex: 9 },
  { name: "System State Library", category: "Product - Settings", format: "Figma", dayDue: 10, phaseIndex: 9 },
  { name: "Email Templates (5)", category: "Product - Settings", format: "Figma", dayDue: 10, phaseIndex: 9 },

  // Prototypes
  { name: "Interactive Prototype - Onboarding", category: "Prototypes", format: "Figma Prototype", dayDue: 11, phaseIndex: 10 },
  { name: "Interactive Prototype - Dashboard", category: "Prototypes", format: "Figma Prototype", dayDue: 11, phaseIndex: 10 },
  { name: "Loom Walkthroughs (2)", category: "Prototypes", format: "Loom", dayDue: 11, phaseIndex: 10 },

  // Handoff
  { name: "Dev Handoff Specs (annotated)", category: "Handoff", format: "Figma Dev Mode", dayDue: 12, phaseIndex: 11 },
  { name: "Design Handoff Doc", category: "Handoff", format: "Notion / Google Docs", dayDue: 12, phaseIndex: 11 },
  { name: "Asset Export Package", category: "Handoff", format: "SVG/PNG folders", dayDue: 12, phaseIndex: 11 },
  { name: "Component Naming Map", category: "Handoff", format: "Google Sheets", dayDue: 12, phaseIndex: 11 },

  // Comms
  { name: "In-App Microcopy Library", category: "Comms", format: "Google Sheets", dayDue: 13, phaseIndex: 12 },
  { name: "Content Calendar (2 weeks)", category: "Comms", format: "Notion / Sheets", dayDue: 13, phaseIndex: 12 },
  { name: "Email Sequences (8 emails)", category: "Comms", format: "Google Docs", dayDue: 13, phaseIndex: 12 },

  // Final QA
  { name: "Design QA Checklist", category: "Final QA", format: "Spreadsheet", dayDue: 14, phaseIndex: 13 },
  { name: "Accessibility Audit Report", category: "Final QA", format: "Figma + PDF", dayDue: 14, phaseIndex: 13 },
  { name: "Case Study Presentation (15-20 slides)", category: "Final QA", format: "Figma / Keynote", dayDue: 14, phaseIndex: 13 },
  { name: "Final Figma File (cleaned + organized)", category: "Final QA", format: "Figma", dayDue: 14, phaseIndex: 13 },
];

// ============================================================
// DAILY SCHEDULE (14 days)
// ============================================================
const DAILY_SCHEDULE = [
  { day: 1, date: "2026-02-09", phase: "Research & Audit", morningBlock: "Competitive audit: screenshot + analyze 6 competitors (Intercom, Drift, Tidio, Crisp, Botpress, Voiceflow). Document patterns in onboarding, dashboards, pricing.", afternoonBlock: "Heuristic audit of current AutoCrew site. Create 3 user personas. Map end-to-end user journey from awareness to value.", deliverables: "Competitor Analysis, Heuristic Audit, 3 Persona Cards, Journey Map", totalHours: 8 },
  { day: 2, date: "2026-02-10", phase: "Brand Foundation", morningBlock: "Brand strategy: positioning statement, brand attributes, personality traits. Define tone of voice principles with real examples per touchpoint.", afternoonBlock: "Messaging framework: headline hierarchy per page, value props per persona. Feature naming conventions (Crews, Agents, etc.).", deliverables: "Brand Strategy 1-pager, TOV Guidelines, Messaging Matrix, Product Taxonomy", totalHours: 7 },
  { day: 3, date: "2026-02-11", phase: "Visual Identity", morningBlock: "Logo system: refinements, variations (wordmark, icon, favicon), dark/light. Color palette with semantic colors and WCAG contrast checks.", afternoonBlock: "Typography scale for web + product. Iconography guidelines and starter set (20 icons). Illustration/imagery moodboard.", deliverables: "Logo System, Color Palette, Type Scale, Icon Set, Visual Direction", totalHours: 8 },
  { day: 4, date: "2026-02-12", phase: "Design System", morningBlock: "Set up Figma file architecture. Build core components: buttons (all states), inputs, dropdowns, modals, tooltips, badges.", afternoonBlock: "Layout components: sidebar nav, top bar, page header, content containers. Spacing system and grid documentation.", deliverables: "Component Library v1, Layout System, Spacing Spec, Figma Architecture", totalHours: 8 },
  { day: 5, date: "2026-02-13", phase: "Website Polish", morningBlock: "Homepage redesign applying new brand, TOV, messaging. Hero section, features grid, social proof, CTAs.", afternoonBlock: "Pricing page design. Docs/resources page template.", deliverables: "Homepage Hi-Fi (D+M), Pricing Page, Docs Template", totalHours: 7.5 },
  { day: 6, date: "2026-02-16", phase: "Onboarding Flow", morningBlock: "Map onboarding flow in FigJam. Design auth screens (signup, login, magic link, Google SSO).", afternoonBlock: "Setup wizard: 4-5 steps (business type, use case, crew config). Embed/install guide screen with live preview.", deliverables: "Onboarding Flow Map, Auth Screens, Setup Wizard, Install Guide", totalHours: 8 },
  { day: 7, date: "2026-02-17", phase: "Dashboard", morningBlock: "Main dashboard: KPI cards (conversations, leads, response time, satisfaction), activity feed, crew status.", afternoonBlock: "Sidebar navigation system. Empty states for all key screens (6-8 variations).", deliverables: "Dashboard Home, Nav System, Empty States", totalHours: 7.5 },
  { day: 8, date: "2026-02-18", phase: "Crew Management", morningBlock: "Crew list page (card/table toggle). Crew detail page with 5-6 config tabs.", afternoonBlock: "Knowledge base UI: upload, URL scraping, manual entry, processing status.", deliverables: "Crew List, Crew Detail (6 tabs), Knowledge Base UI", totalHours: 8 },
  { day: 9, date: "2026-02-19", phase: "Analytics & Conversations", morningBlock: "Analytics dashboard: charts, date picker, key metrics, export. Use Recharts-style patterns.", afternoonBlock: "Conversation list + detail view. Contacts/leads page with filters and lead cards.", deliverables: "Analytics Page, Conversations UI, Contacts Page", totalHours: 8 },
  { day: 10, date: "2026-02-20", phase: "Settings & Polish", morningBlock: "Settings pages: account, team, billing, integrations, API keys, notifications.", afternoonBlock: "Billing flow. Error/loading/toast states library. Email templates (5).", deliverables: "Settings (6 screens), Billing Flow, State Library, Email Templates", totalHours: 8.5 },
  { day: 11, date: "2026-02-23", phase: "Prototype", morningBlock: "Build Figma prototype: full onboarding flow (signup through first crew live).", afternoonBlock: "Build Figma prototype: core dashboard loop. Record 2 Loom walkthroughs.", deliverables: "2 Interactive Prototypes, 2 Loom Videos", totalHours: 7.5 },
  { day: 12, date: "2026-02-24", phase: "Handoff", morningBlock: "Design specs: annotate all screens with spacing, colors, component props, responsive notes.", afternoonBlock: "Design handoff doc. Asset export. Component naming map for developers.", deliverables: "Dev Specs, Handoff Doc, Asset Package, Component Map", totalHours: 7.5 },
  { day: 13, date: "2026-02-25", phase: "Comms Strategy", morningBlock: "Polish website copy (all pages). Write in-app microcopy library.", afternoonBlock: "Content calendar for launch. Email sequences: onboarding drip (5) + re-engagement (3).", deliverables: "Website Copy, Microcopy Library, Content Calendar, Email Sequences", totalHours: 8 },
  { day: 14, date: "2026-02-26", phase: "Final Delivery", morningBlock: "Full design QA against system. Accessibility audit (contrast, focus, annotations).", afternoonBlock: "Build case study deck (15-20 slides). Clean and organize final Figma file.", deliverables: "QA Report, A11y Report, Case Study Deck, Final Figma File", totalHours: 8 },
];

// ============================================================
// RESEARCH DATA
// ============================================================
const COMPETITORS = [
  { title: "Intercom", content: "Analyze: onboarding, dashboard, pricing, chat widget, AI features. Key questions: How do they handle first-time setup? What does their analytics look like?", tags: ["chat", "support", "AI"] },
  { title: "Drift", content: "Analyze: lead gen flows, chatbot builder, integrations page. Key questions: How do they pitch AI vs human agents? What's their onboarding friction?", tags: ["leadgen", "chat", "sales"] },
  { title: "Tidio", content: "Analyze: free tier experience, widget customization, knowledge base. Key questions: What makes their self-serve onboarding work? How simple is crew setup?", tags: ["chat", "freemium", "SMB"] },
  { title: "Crisp", content: "Analyze: dashboard layout, conversation management, pricing model. Key questions: How do they organize conversations? What's their empty state?", tags: ["chat", "support", "dashboard"] },
  { title: "Botpress", content: "Analyze: bot builder UX, flow editor, deployment, developer docs. Key questions: How technical is the setup? What's the learning curve?", tags: ["builder", "developer", "flows"] },
  { title: "Voiceflow", content: "Analyze: conversational design tool, collaboration, templates. Key questions: How do they handle knowledge base training? What's the AI config UX?", tags: ["builder", "design", "collaboration"] },
];

const HEURISTICS = [
  { title: "Visibility of system status", content: "Check: loading states, progress indicators, feedback on actions", score: null },
  { title: "Match between system and real world", content: "Check: language clarity, jargon-free copy, familiar patterns", score: null },
  { title: "User control and freedom", content: "Check: undo, back navigation, cancel flows, exit points", score: null },
  { title: "Consistency and standards", content: "Check: component reuse, naming, interaction patterns", score: null },
  { title: "Error prevention", content: "Check: form validation, confirmation dialogs, safe defaults", score: null },
  { title: "Recognition over recall", content: "Check: labels, tooltips, contextual help, breadcrumbs", score: null },
  { title: "Flexibility and efficiency", content: "Check: shortcuts, power user features, customization", score: null },
  { title: "Aesthetic and minimalist design", content: "Check: visual noise, information hierarchy, whitespace", score: null },
  { title: "Help users recover from errors", content: "Check: error messages, recovery paths, support access", score: null },
  { title: "Help and documentation", content: "Check: onboarding, docs, tooltips, knowledge base", score: null },
];

const PERSONAS = [
  { title: "SMB Owner", content: "Age/Role: 35-45, Founder/CEO. Company size: 1-10 employees. Goal: Save time on customer support. Pain point: Can't afford a support team. Tech comfort: Low — needs no-code. Decision factor: Price and simplicity. Success metric: Hours saved per week.", tags: ["SMB", "non-technical", "price-sensitive"] },
  { title: "Marketing Manager", content: "Age/Role: 28-38, Marketing Manager. Company size: 50-200 employees. Goal: Generate more qualified leads. Pain point: Lead forms have low conversion. Tech comfort: Medium — can handle some config. Decision factor: Integration with CRM. Success metric: Leads captured per month.", tags: ["mid-market", "leadgen", "CRM"] },
  { title: "Customer Support Lead", content: "Age/Role: 30-40, Support Team Lead. Company size: 200-1000 employees. Goal: Scale support without hiring. Pain point: Ticket backlog growing fast. Tech comfort: High — wants API access. Decision factor: Reliability and analytics. Success metric: Avg response time reduction.", tags: ["enterprise", "support", "analytics"] },
];

const REFERENCES = [
  { title: "Figma", content: "All UI design, prototyping, design system, handoff", tags: ["design-tool"] },
  { title: "FigJam", content: "Journey maps, flow diagrams, competitor analysis boards", tags: ["design-tool"] },
  { title: "Stark (Figma Plugin)", content: "Accessibility contrast checking, WCAG compliance", tags: ["design-tool"] },
  { title: "Content Reel (Figma Plugin)", content: "Realistic placeholder content for mockups", tags: ["design-tool"] },
  { title: "Phosphor Icons", content: "Flexible, consistent icon set. Match to brand weight", tags: ["icons"] },
  { title: "Lucide Icons", content: "Alternative clean icon set. Good for product UI", tags: ["icons"] },
  { title: "Linear.app", content: "Best-in-class SaaS dashboard, navigation, and density", tags: ["inspiration"] },
  { title: "Vercel Dashboard", content: "Clean developer-focused dashboard patterns", tags: ["inspiration"] },
  { title: "Stripe Dashboard", content: "Analytics, settings, billing page gold standard", tags: ["inspiration"] },
  { title: "Intercom (competitor)", content: "Chat widget, onboarding, and conversation management", tags: ["inspiration"] },
  { title: "Resend.com", content: "Clean SaaS marketing site + product UI", tags: ["inspiration"] },
  { title: "Mixpanel Dashboard", content: "Chart types, date ranges, metric card layouts", tags: ["analytics"] },
  { title: "Amplitude UI", content: "Funnel visualization, user segmentation patterns", tags: ["analytics"] },
  { title: "Loom's onboarding", content: "Progressive disclosure, minimal steps to value", tags: ["onboarding"] },
  { title: "Notion's onboarding", content: "Use-case selection, template-based setup", tags: ["onboarding"] },
  { title: "Inter (Google Fonts)", content: "Best system font for product UI. Great at small sizes", tags: ["typography"] },
  { title: "Plus Jakarta Sans", content: "Good alternative for marketing site headings", tags: ["typography"] },
  { title: "Stripe's UX writing", content: "Gold standard for clear, concise microcopy", tags: ["copy"] },
  { title: "Loom", content: "Record async design walkthroughs for stakeholders", tags: ["prototyping"] },
  { title: "Figma Dev Mode", content: "Auto-generate specs, measurements, code snippets", tags: ["handoff"] },
  { title: "Baymard Institute", content: "UX benchmarks for e-commerce/SaaS patterns", tags: ["research"] },
  { title: "NN/g (Nielsen Norman)", content: "Evidence-based UX guidelines and heuristics", tags: ["research"] },
];

// ============================================================
// SEED FUNCTION
// ============================================================
export const seedDatabase = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Check if project already exists
    const existing = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
      .first();

    if (existing) {
      return { status: "skipped", message: "AutoCrew project already exists" };
    }

    const now = Date.now();

    // 1. Create project
    const projectId = await ctx.db.insert("projects", {
      ...PROJECT,
      userId: "seed-user", // Placeholder user ID for seed data
      createdAt: now,
      updatedAt: now,
    });

    // 2. Create phases
    const phaseIds: Id<"phases">[] = [];
    for (const phase of PHASES) {
      const phaseId = await ctx.db.insert("phases", {
        projectId,
        ...phase,
      });
      phaseIds.push(phaseId);
    }

    // 3. Create tasks
    for (let i = 0; i < TASKS.length; i++) {
      const task = TASKS[i];
      await ctx.db.insert("tasks", {
        projectId,
        phaseId: phaseIds[task.phaseIndex],
        identifier: task.identifier,
        title: task.title,
        description: task.description,
        deliverable: task.deliverable,
        priority: task.priority,
        status: "backlog", // All tasks start in backlog
        day: task.day,
        estimatedHours: task.estimatedHours,
        tools: task.tools,
        notes: task.notes,
        order: i,
        createdAt: now,
        updatedAt: now,
      });
    }

    // 4. Create deliverables
    for (let i = 0; i < DELIVERABLES.length; i++) {
      const d = DELIVERABLES[i];
      await ctx.db.insert("deliverables", {
        projectId,
        phaseId: phaseIds[d.phaseIndex],
        name: d.name,
        format: d.format,
        status: "not_started",
        dayDue: d.dayDue,
        order: i,
        createdAt: now,
        updatedAt: now,
      });
    }

    // 5. Create daily schedule
    for (const day of DAILY_SCHEDULE) {
      await ctx.db.insert("dailySchedule", {
        projectId,
        ...day,
      });
    }

    // 6. Create research entries
    for (const comp of COMPETITORS) {
      await ctx.db.insert("research", {
        projectId,
        category: "competitor",
        title: comp.title,
        content: comp.content,
        score: undefined,
        tags: comp.tags,
        order: 0,
      });
    }

    for (let i = 0; i < HEURISTICS.length; i++) {
      await ctx.db.insert("research", {
        projectId,
        category: "heuristic",
        title: HEURISTICS[i].title,
        content: HEURISTICS[i].content,
        score: undefined,
        tags: [],
        order: i,
      });
    }

    for (const persona of PERSONAS) {
      await ctx.db.insert("research", {
        projectId,
        category: "persona",
        title: persona.title,
        content: persona.content,
        score: undefined,
        tags: persona.tags,
        order: 0,
      });
    }

    for (let i = 0; i < REFERENCES.length; i++) {
      await ctx.db.insert("research", {
        projectId,
        category: "reference",
        title: REFERENCES[i].title,
        content: REFERENCES[i].content,
        score: undefined,
        tags: REFERENCES[i].tags,
        order: i,
      });
    }

    return {
      status: "success",
      message: `Seeded AutoCrew project with ${PHASES.length} phases, ${TASKS.length} tasks, ${DELIVERABLES.length} deliverables, ${DAILY_SCHEDULE.length} schedule days, and ${COMPETITORS.length + HEURISTICS.length + PERSONAS.length + REFERENCES.length} research entries`,
    };
  },
});