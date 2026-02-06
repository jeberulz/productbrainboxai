// convex/seed.ts
// Run with: npx convex run seed:seedDatabase
//
// This file contains ALL seed data for the AutoCrew demo project.
// It is idempotent — safe to run multiple times.
//
// Uses internalMutation to bypass auth checks (seed data has no
// authenticated user context).

import { internalMutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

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
  deliverable: string;
  priority: "urgent" | "high" | "medium" | "low" | "none";
  status: "backlog" | "todo" | "in_progress" | "in_review" | "done" | "cancelled";
  estimatedHours: number;
  tools: string[];
  notes: string;
}

const TASKS: TaskSeed[] = [
  // Day 1 — Research & Audit
  { identifier: "AC-001", day: 1, phaseIndex: 0, title: "Competitive audit: Intercom, Drift, Tidio, Crisp, Botpress, Voiceflow", deliverable: "Competitor Analysis Doc (Figma/FigJam)", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma", "FigJam"], notes: "Screenshot key flows, pricing pages, dashboards, onboarding" },
  { identifier: "AC-002", day: 1, phaseIndex: 0, title: "Audit current AutoCrew site: heuristic evaluation, content gaps, visual inconsistencies", deliverable: "Heuristic Audit Report", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Figma", "Loom"], notes: "Use Nielsen's 10 heuristics as framework" },
  { identifier: "AC-003", day: 1, phaseIndex: 0, title: "Define target personas: SMB owner, marketing manager, customer support lead", deliverable: "Persona Cards (3)", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Include goals, pain points, tech comfort level" },
  { identifier: "AC-004", day: 1, phaseIndex: 0, title: "Map user journey: Awareness > Sign up > Onboard > First crew > Value moment", deliverable: "User Journey Map", priority: "high", status: "backlog", estimatedHours: 1, tools: ["FigJam"], notes: "Identify drop-off risks at each stage" },

  // Day 2 — Brand Foundation
  { identifier: "AC-005", day: 2, phaseIndex: 1, title: "Define brand strategy: positioning statement, brand attributes, personality", deliverable: "Brand Strategy Doc (1-pager)", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Notion", "Google Docs"], notes: "Answer: What makes AutoCrew different from Intercom/Drift?" },
  { identifier: "AC-006", day: 2, phaseIndex: 1, title: "Define tone of voice: principles, do/don't examples across touchpoints", deliverable: "Tone of Voice Guidelines", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Google Docs", "Figma"], notes: "Cover: website, in-app, emails, error states, empty states" },
  { identifier: "AC-007", day: 2, phaseIndex: 1, title: "Create messaging framework: headline hierarchy, taglines, value props per persona", deliverable: "Messaging Matrix", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Google Sheets", "Figma"], notes: "Map messages to funnel stages" },
  { identifier: "AC-008", day: 2, phaseIndex: 1, title: "Develop naming conventions for features (Crews, Agents, Flows, etc.)", deliverable: "Product Taxonomy Doc", priority: "high", status: "backlog", estimatedHours: 1, tools: ["Notion"], notes: "Consistent naming = less cognitive load" },

  // Day 3 — Visual Identity
  { identifier: "AC-009", day: 3, phaseIndex: 2, title: "Design logo refinement/variations: wordmark, icon, favicon, dark/light modes", deliverable: "Logo System (Figma)", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma", "Illustrator"], notes: "Include usage rules and clear space" },
  { identifier: "AC-010", day: 3, phaseIndex: 2, title: "Build color system: primary, secondary, semantic (success/error/warning), neutrals", deliverable: "Color Palette with accessibility contrast ratios", priority: "urgent", status: "backlog", estimatedHours: 1.5, tools: ["Figma", "Stark plugin"], notes: "WCAG AA minimum on all combinations" },
  { identifier: "AC-011", day: 3, phaseIndex: 2, title: "Define typography scale: headings, body, captions, code — web + product", deliverable: "Typography System", priority: "urgent", status: "backlog", estimatedHours: 1, tools: ["Figma"], notes: "Use Inter or similar system font for product" },
  { identifier: "AC-012", day: 3, phaseIndex: 2, title: "Create iconography style: line weight, corner radius, sizing grid", deliverable: "Icon Guidelines + starter set (20 icons)", priority: "high", status: "backlog", estimatedHours: 1.5, tools: ["Figma", "Phosphor", "Lucide"], notes: "Match brand personality" },
  { identifier: "AC-013", day: 3, phaseIndex: 2, title: "Define illustration/imagery direction: style, do/don't, example mockups", deliverable: "Visual Direction Moodboard", priority: "medium", status: "backlog", estimatedHours: 1, tools: ["Figma"], notes: "3D vs flat vs abstract — pick one and commit" },

  // Day 4 — Design System
  { identifier: "AC-014", day: 4, phaseIndex: 3, title: "Set up Figma file structure: pages, frames, naming convention, component library", deliverable: "Figma File Architecture", priority: "urgent", status: "backlog", estimatedHours: 1, tools: ["Figma"], notes: "Follow Figma best practices for team handoff" },
  { identifier: "AC-015", day: 4, phaseIndex: 3, title: "Build core components: buttons, inputs, dropdowns, modals, tooltips, badges, cards", deliverable: "Component Library v1 (Figma)", priority: "urgent", status: "backlog", estimatedHours: 4, tools: ["Figma"], notes: "Include all states: default, hover, active, disabled, loading, error" },
  { identifier: "AC-016", day: 4, phaseIndex: 3, title: "Build layout components: sidebar nav, top bar, page header, content container", deliverable: "Layout Components", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Support responsive breakpoints" },
  { identifier: "AC-017", day: 4, phaseIndex: 3, title: "Create spacing and grid system: 4px/8px base unit, layout grid, section spacing", deliverable: "Spacing & Grid Spec", priority: "high", status: "backlog", estimatedHours: 1, tools: ["Figma"], notes: "Document in design system page" },

  // Day 5 — Website Polish
  { identifier: "AC-018", day: 5, phaseIndex: 4, title: "Redesign homepage with new brand: hero, features, social proof, CTA sections", deliverable: "Homepage Hi-Fi (Desktop + Mobile)", priority: "urgent", status: "backlog", estimatedHours: 4, tools: ["Figma"], notes: "Apply new TOV, messaging framework, visual identity" },
  { identifier: "AC-019", day: 5, phaseIndex: 4, title: "Design pricing page: tier comparison, FAQ, trust signals", deliverable: "Pricing Page Hi-Fi", priority: "high", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Study Stripe/Linear pricing pages for structure" },
  { identifier: "AC-020", day: 5, phaseIndex: 4, title: "Design docs/resource pages: getting started, API docs landing", deliverable: "Docs Page Templates", priority: "medium", status: "backlog", estimatedHours: 1.5, tools: ["Figma"], notes: "Clean, scannable layout. Reference Stripe Docs" },

  // Day 6 — Onboarding Flow
  { identifier: "AC-021", day: 6, phaseIndex: 5, title: "Map onboarding flow: signup > welcome > create first crew > embed > first conversation", deliverable: "Onboarding Flow Diagram", priority: "urgent", status: "backlog", estimatedHours: 1.5, tools: ["FigJam"], notes: "Identify minimum steps to first value moment" },
  { identifier: "AC-022", day: 6, phaseIndex: 5, title: "Design signup/login screens: email, Google SSO, magic link", deliverable: "Auth Screens (4-6 screens)", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Keep it dead simple. One CTA per screen" },
  { identifier: "AC-023", day: 6, phaseIndex: 5, title: "Design welcome/setup wizard: business type, use case selection, crew config", deliverable: "Setup Wizard (4-5 steps)", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma"], notes: "Progress indicator, skip option, contextual tips" },
  { identifier: "AC-024", day: 6, phaseIndex: 5, title: "Design embed/install instructions screen: code snippet, CMS plugins, test mode", deliverable: "Install Guide Screen", priority: "high", status: "backlog", estimatedHours: 1.5, tools: ["Figma"], notes: "Show live preview of chatbot on their site" },

  // Day 7 — Dashboard
  { identifier: "AC-025", day: 7, phaseIndex: 6, title: "Design main dashboard: KPI cards, activity feed, crew status, quick actions", deliverable: "Dashboard Home Hi-Fi", priority: "urgent", status: "backlog", estimatedHours: 4, tools: ["Figma"], notes: "Show: total conversations, leads captured, response time, satisfaction" },
  { identifier: "AC-026", day: 7, phaseIndex: 6, title: "Design sidebar navigation: crews, conversations, contacts, analytics, settings, billing", deliverable: "Navigation System", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Collapsible sidebar, active states, section grouping" },
  { identifier: "AC-027", day: 7, phaseIndex: 6, title: "Design empty states for all key screens: no crews, no conversations, no data", deliverable: "Empty State Designs (6-8)", priority: "high", status: "backlog", estimatedHours: 1.5, tools: ["Figma"], notes: "Each empty state should guide user to take action" },

  // Day 8 — Crew Management
  { identifier: "AC-028", day: 8, phaseIndex: 7, title: "Design crew list view: card/table toggle, status indicators, quick actions", deliverable: "Crew List Page", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Show: name, type, status, conversations count, last active" },
  { identifier: "AC-029", day: 8, phaseIndex: 7, title: "Design crew detail/config: settings tabs, knowledge base upload, prompt editor, test chat", deliverable: "Crew Detail Page (5-6 tabs)", priority: "urgent", status: "backlog", estimatedHours: 4, tools: ["Figma"], notes: "Tabs: Overview, Knowledge Base, Settings, Appearance, Test, Analytics" },
  { identifier: "AC-030", day: 8, phaseIndex: 7, title: "Design knowledge base management: file upload, URL scraping, manual entry, status", deliverable: "Knowledge Base UI", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Show processing status, source list, search within KB" },

  // Day 9 — Analytics & Conversations
  { identifier: "AC-031", day: 9, phaseIndex: 8, title: "Design analytics dashboard: charts, date range picker, export, key metrics", deliverable: "Analytics Page Hi-Fi", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma"], notes: "Metrics: conversations, resolution rate, avg response time, satisfaction, leads" },
  { identifier: "AC-032", day: 9, phaseIndex: 8, title: "Design conversation list and detail view: filters, search, transcript, sentiment tags", deliverable: "Conversations UI", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma"], notes: "Include: human handoff indicator, lead flag, sentiment score" },
  { identifier: "AC-033", day: 9, phaseIndex: 8, title: "Design contacts/leads list: table with filters, lead detail card, export", deliverable: "Contacts/Leads Page", priority: "high", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "CRM-lite view. Show lead score, source crew, conversation history" },

  // Day 10 — Settings & Polish
  { identifier: "AC-034", day: 10, phaseIndex: 9, title: "Design settings pages: account, team, billing, integrations, API keys, notifications", deliverable: "Settings Pages (6 screens)", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma"], notes: "Organize in clear sections. Show current plan usage" },
  { identifier: "AC-035", day: 10, phaseIndex: 9, title: "Design billing/upgrade flow: plan comparison, checkout, payment confirmation", deliverable: "Billing Flow (3-4 screens)", priority: "high", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Include usage meters, overage warnings" },
  { identifier: "AC-036", day: 10, phaseIndex: 9, title: "Design error states, loading states, confirmation dialogs, toast notifications", deliverable: "System State Library", priority: "high", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Cover: 404, 500, timeout, offline, permission denied" },
  { identifier: "AC-037", day: 10, phaseIndex: 9, title: "Design email templates: welcome, invite, weekly digest, usage alert, password reset", deliverable: "Email Template Designs (5)", priority: "medium", status: "backlog", estimatedHours: 1.5, tools: ["Figma"], notes: "Match brand. Mobile-first" },

  // Day 11 — Prototype
  { identifier: "AC-038", day: 11, phaseIndex: 10, title: "Build interactive prototype: onboarding flow (signup to first crew live)", deliverable: "Figma Prototype - Onboarding", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma Prototyping"], notes: "Click-through for stakeholder demo" },
  { identifier: "AC-039", day: 11, phaseIndex: 10, title: "Build interactive prototype: core dashboard loop (dashboard > crew > conversation)", deliverable: "Figma Prototype - Dashboard", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma Prototyping"], notes: "Show key happy paths" },
  { identifier: "AC-040", day: 11, phaseIndex: 10, title: "Record Loom walkthrough of both prototypes for async review", deliverable: "2 Loom Videos (5-8 min each)", priority: "high", status: "backlog", estimatedHours: 1.5, tools: ["Loom"], notes: "Narrate design decisions and rationale" },

  // Day 12 — Handoff
  { identifier: "AC-041", day: 12, phaseIndex: 11, title: "Prepare design specs: spacing, colors, component props, responsive breakpoints", deliverable: "Dev Handoff Specs (Figma Dev Mode)", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma Dev Mode"], notes: "Annotate complex interactions" },
  { identifier: "AC-042", day: 12, phaseIndex: 11, title: "Create design-to-dev documentation: component inventory, interaction patterns, edge cases", deliverable: "Design Handoff Doc", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Notion", "Figma"], notes: "Include: what to build first, dependencies, known tech constraints" },
  { identifier: "AC-043", day: 12, phaseIndex: 11, title: "Export all assets: icons (SVG), illustrations, favicons, OG images, app icons", deliverable: "Asset Export Package", priority: "high", status: "backlog", estimatedHours: 1.5, tools: ["Figma"], notes: "Organize in folders by type and size" },
  { identifier: "AC-044", day: 12, phaseIndex: 11, title: "Write frontend component naming map: design names to code names", deliverable: "Component Mapping Table", priority: "medium", status: "backlog", estimatedHours: 1, tools: ["Google Sheets"], notes: "Prevents miscommunication during build" },

  // Day 13 — Comms Strategy
  { identifier: "AC-045", day: 13, phaseIndex: 12, title: "Write website copy: homepage, pricing, about, docs landing (final polished versions)", deliverable: "Website Copy Deck", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Google Docs"], notes: "Apply tone of voice guidelines from Day 2" },
  { identifier: "AC-046", day: 13, phaseIndex: 12, title: "Write in-app microcopy: tooltips, empty states, error messages, onboarding steps", deliverable: "Microcopy Library (spreadsheet)", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Google Sheets"], notes: "Max 2 lines per message. Be helpful not clever" },
  { identifier: "AC-047", day: 13, phaseIndex: 12, title: "Create content calendar: launch sequence (pre-launch, launch day, post-launch)", deliverable: "Content Calendar (2-week plan)", priority: "high", status: "backlog", estimatedHours: 1.5, tools: ["Google Sheets", "Notion"], notes: "Channels: Twitter/X, LinkedIn, Product Hunt, email" },
  { identifier: "AC-048", day: 13, phaseIndex: 12, title: "Write email sequences: onboarding drip (5 emails), re-engagement (3 emails)", deliverable: "Email Copy Deck", priority: "high", status: "backlog", estimatedHours: 1.5, tools: ["Google Docs"], notes: "Subject lines, preview text, body, CTA for each" },

  // Day 14 — Final Delivery
  { identifier: "AC-049", day: 14, phaseIndex: 13, title: "Full design QA: consistency check across all screens, component usage, spacing, colors", deliverable: "QA Checklist (completed)", priority: "urgent", status: "backlog", estimatedHours: 2, tools: ["Figma"], notes: "Check every screen against design system" },
  { identifier: "AC-050", day: 14, phaseIndex: 13, title: "Accessibility audit: contrast ratios, focus states, screen reader annotations", deliverable: "Accessibility Report", priority: "urgent", status: "backlog", estimatedHours: 1.5, tools: ["Stark", "axe DevTools"], notes: "WCAG 2.1 AA as minimum standard" },
  { identifier: "AC-051", day: 14, phaseIndex: 13, title: "Build case study presentation: problem, process, decisions, outcomes, next steps", deliverable: "Case Study Deck (15-20 slides)", priority: "urgent", status: "backlog", estimatedHours: 3, tools: ["Figma", "Keynote"], notes: "Portfolio-ready. Show before/after where possible" },
  { identifier: "AC-052", day: 14, phaseIndex: 13, title: "Organize Figma file: clean layers, remove unused, add cover pages, version tag", deliverable: "Final Figma File (production-ready)", priority: "urgent", status: "backlog", estimatedHours: 1.5, tools: ["Figma"], notes: "Anyone should be able to navigate this file cold" },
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

// Map task indices to deliverable indices
// Each entry: [taskIndex, deliverableIndex]
// Some tasks produce multiple deliverables, some deliverables are produced by multiple tasks
const TASK_DELIVERABLE_MAP: [number, number][] = [
  // Day 1 - Research & Audit
  [0, 0],   // AC-001: Competitor Analysis → Competitor Analysis (6 products)
  [1, 1],   // AC-002: Heuristic Audit → Heuristic Audit Report
  [2, 2],   // AC-003: Persona Cards → User Personas (3)
  [3, 3],   // AC-004: User Journey Map → User Journey Map

  // Day 2 - Brand Foundation
  [4, 4],   // AC-005: Brand Strategy → Brand Strategy 1-Pager
  [5, 5],   // AC-006: Tone of Voice → Tone of Voice Guidelines
  [6, 6],   // AC-007: Messaging Framework → Messaging Framework / Matrix
  [7, 7],   // AC-008: Product Taxonomy → Product Taxonomy / Naming

  // Day 3 - Visual Identity
  [8, 8],   // AC-009: Logo System → Logo System (all variations)
  [9, 9],   // AC-010: Color System → Color Palette (with contrast ratios)
  [10, 10], // AC-011: Typography Scale → Typography Scale
  [11, 11], // AC-012: Iconography → Iconography Set (20 icons)
  [12, 12], // AC-013: Visual Direction → Visual Direction Moodboard

  // Day 4 - Design System
  [13, 13], // AC-014: Figma Architecture → Figma File Architecture
  [14, 14], // AC-015: Core Components → Core Component Library
  [15, 15], // AC-016: Layout Components → Layout Components
  [16, 16], // AC-017: Spacing & Grid → Spacing & Grid System

  // Day 5 - Website Polish
  [17, 17], // AC-018: Homepage → Homepage Hi-Fi (Desktop + Mobile)
  [18, 18], // AC-019: Pricing Page → Pricing Page
  [19, 19], // AC-020: Docs Pages → Docs Page Template

  // Day 6 - Onboarding Flow
  [20, 21], // AC-021: Onboarding Flow → Onboarding Flow Diagram
  [21, 22], // AC-022: Auth Screens → Auth Screens (4-6)
  [22, 23], // AC-023: Setup Wizard → Setup Wizard (4-5 steps)
  [23, 24], // AC-024: Embed/Install → Embed/Install Guide

  // Day 7 - Dashboard
  [24, 25], // AC-025: Main Dashboard → Dashboard Home
  [25, 26], // AC-026: Sidebar Navigation → Navigation System
  [26, 27], // AC-027: Empty States → Empty States (6-8)

  // Day 8 - Crew Management
  [27, 28], // AC-028: Crew List → Crew List Page
  [28, 29], // AC-029: Crew Detail → Crew Detail Page (6 tabs)
  [29, 30], // AC-030: Knowledge Base → Knowledge Base UI

  // Day 9 - Analytics & Conversations
  [30, 31], // AC-031: Analytics Dashboard → Analytics Dashboard
  [31, 32], // AC-032: Conversation UI → Conversation List + Detail
  [32, 33], // AC-033: Contacts/Leads → Contacts/Leads Page

  // Day 10 - Settings & Polish
  [33, 34], // AC-034: Settings Pages → Settings Pages (6 screens)
  [34, 35], // AC-035: Billing Flow → Billing/Upgrade Flow
  [35, 36], // AC-036: System States → System State Library
  [36, 37], // AC-037: Email Templates → Email Templates (5)

  // Day 11 - Prototype
  [37, 38], // AC-038: Onboarding Prototype → Interactive Prototype - Onboarding
  [38, 39], // AC-039: Dashboard Prototype → Interactive Prototype - Dashboard
  [39, 40], // AC-040: Loom Walkthroughs → Loom Walkthroughs (2)

  // Day 12 - Handoff
  [40, 41], // AC-041: Design Specs → Dev Handoff Specs (annotated)
  [41, 42], // AC-042: Handoff Documentation → Design Handoff Doc
  [42, 43], // AC-043: Asset Exports → Asset Export Package
  [43, 44], // AC-044: Component Naming → Component Naming Map

  // Day 13 - Comms Strategy
  [44, 20], // AC-045: Website Copy → Website Copy (all pages)
  [45, 45], // AC-046: In-App Microcopy → In-App Microcopy Library
  [46, 46], // AC-047: Content Calendar → Content Calendar (2 weeks)
  [47, 47], // AC-048: Email Sequences → Email Sequences (8 emails)

  // Day 14 - Final Delivery
  [48, 48], // AC-049: Design QA → Design QA Checklist
  [49, 49], // AC-050: Accessibility Audit → Accessibility Audit Report
  [50, 50], // AC-051: Case Study → Case Study Presentation (15-20 slides)
  [51, 51], // AC-052: Figma Cleanup → Final Figma File (cleaned + organized)
];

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
  { title: "Intercom", content: "Analyze: onboarding, dashboard, pricing, chat widget, AI features. Key questions: How do they handle first-time setup? What does their analytics look like?", tags: ["chat", "support", "AI"], score: 9 },
  { title: "Drift", content: "Analyze: lead gen flows, chatbot builder, integrations page. Key questions: How do they pitch AI vs human agents? What's their onboarding friction?", tags: ["leadgen", "chat", "sales"], score: 8 },
  { title: "Tidio", content: "Analyze: free tier experience, widget customization, knowledge base. Key questions: What makes their self-serve onboarding work? How simple is crew setup?", tags: ["chat", "freemium", "SMB"], score: 7 },
  { title: "Crisp", content: "Analyze: dashboard layout, conversation management, pricing model. Key questions: How do they organize conversations? What's their empty state?", tags: ["chat", "support", "dashboard"], score: 7 },
  { title: "Botpress", content: "Analyze: bot builder UX, flow editor, deployment, developer docs. Key questions: How technical is the setup? What's the learning curve?", tags: ["builder", "developer", "flows"], score: 8 },
  { title: "Voiceflow", content: "Analyze: conversational design tool, collaboration, templates. Key questions: How do they handle knowledge base training? What's the AI config UX?", tags: ["builder", "design", "collaboration"], score: 8 },
];

const HEURISTICS = [
  { title: "Visibility of system status", content: "Check: loading states, progress indicators, feedback on actions", score: 6 },
  { title: "Match between system and real world", content: "Check: language clarity, jargon-free copy, familiar patterns", score: 7 },
  { title: "User control and freedom", content: "Check: undo, back navigation, cancel flows, exit points", score: 5 },
  { title: "Consistency and standards", content: "Check: component reuse, naming, interaction patterns", score: 4 },
  { title: "Error prevention", content: "Check: form validation, confirmation dialogs, safe defaults", score: 5 },
  { title: "Recognition over recall", content: "Check: labels, tooltips, contextual help, breadcrumbs", score: 7 },
  { title: "Flexibility and efficiency", content: "Check: shortcuts, power user features, customization", score: 3 },
  { title: "Aesthetic and minimalist design", content: "Check: visual noise, information hierarchy, whitespace", score: 8 },
  { title: "Help users recover from errors", content: "Check: error messages, recovery paths, support access", score: 6 },
  { title: "Help and documentation", content: "Check: onboarding, docs, tooltips, knowledge base", score: 5 },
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
// Uses internalMutation to directly insert seed data without auth checks.
// Run with: npx convex run seed:seedDatabase
export const seedDatabase = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Check if project already exists
    const existingProject = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", "autocrew"))
      .first();

    if (existingProject) {
      return { status: "skipped", message: "AutoCrew project already exists" };
    }

    const now = Date.now();

    // 1. Create project
    const projectId = await ctx.db.insert("projects", {
      ...PROJECT,
      userId: "seed-user-001",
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

    // 3. Create tasks (store IDs for linking to deliverables)
    const taskIds: Id<"tasks">[] = [];
    for (let i = 0; i < TASKS.length; i++) {
      const task = TASKS[i];

      // Set status based on day (demo progress)
      let status = task.status;
      let completedAt = undefined;
      if (task.day <= 2) {
        // Days 1-2: completed tasks
        status = "done";
        completedAt = now - (14 - task.day) * 24 * 60 * 60 * 1000; // Completed in the past
      } else if (task.day === 3) {
        // Day 3: in progress
        status = "in_progress";
      }

      const taskId = await ctx.db.insert("tasks", {
        projectId,
        phaseId: phaseIds[task.phaseIndex],
        identifier: task.identifier,
        title: task.title,
        description: "",
        deliverable: task.deliverable,
        priority: task.priority,
        status,
        day: task.day,
        estimatedHours: task.estimatedHours,
        tools: task.tools,
        notes: task.notes,
        order: i,
        completedAt,
        createdAt: now,
        updatedAt: now,
      });
      taskIds.push(taskId);
    }

    // 4. Create deliverables (with task linkage and realistic status)
    // Build a map of deliverable index to task ID
    const deliverableToTaskMap = new Map<number, Id<"tasks">>();
    for (const [taskIdx, deliverableIdx] of TASK_DELIVERABLE_MAP) {
      deliverableToTaskMap.set(deliverableIdx, taskIds[taskIdx]);
    }

    for (let i = 0; i < DELIVERABLES.length; i++) {
      const d = DELIVERABLES[i];
      const linkedTaskId = deliverableToTaskMap.get(i);

      // Set status based on day due (demo progress)
      let status: "not_started" | "in_progress" | "in_review" | "complete" = "not_started";
      if (d.dayDue <= 2) {
        // Days 1-2: completed deliverables
        status = "complete";
      } else if (d.dayDue === 3) {
        // Day 3: in progress
        status = "in_progress";
      }

      await ctx.db.insert("deliverables", {
        projectId,
        taskId: linkedTaskId,
        phaseId: phaseIds[d.phaseIndex],
        name: d.name,
        format: d.format,
        status,
        dayDue: d.dayDue,
        order: i,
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
    for (let i = 0; i < COMPETITORS.length; i++) {
      await ctx.db.insert("research", {
        projectId,
        category: "competitor",
        title: COMPETITORS[i].title,
        content: COMPETITORS[i].content,
        score: COMPETITORS[i].score,
        tags: COMPETITORS[i].tags,
        order: i,
      });
    }

    for (let i = 0; i < HEURISTICS.length; i++) {
      await ctx.db.insert("research", {
        projectId,
        category: "heuristic",
        title: HEURISTICS[i].title,
        content: HEURISTICS[i].content,
        score: HEURISTICS[i].score,
        tags: [],
        order: i,
      });
    }

    for (let i = 0; i < PERSONAS.length; i++) {
      await ctx.db.insert("research", {
        projectId,
        category: "persona",
        title: PERSONAS[i].title,
        content: PERSONAS[i].content,
        tags: PERSONAS[i].tags,
        order: i,
      });
    }

    for (let i = 0; i < REFERENCES.length; i++) {
      await ctx.db.insert("research", {
        projectId,
        category: "reference",
        title: REFERENCES[i].title,
        content: REFERENCES[i].content,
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
