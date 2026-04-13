/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as activity from "../activity.js";
import type * as admin from "../admin.js";
import type * as ai_enhanceDescription from "../ai/enhanceDescription.js";
import type * as ai_generateResearch from "../ai/generateResearch.js";
import type * as ai_generateStructure from "../ai/generateStructure.js";
import type * as ai_generateTasks from "../ai/generateTasks.js";
import type * as ai_llmClient from "../ai/llmClient.js";
import type * as ai_orchestrator from "../ai/orchestrator.js";
import type * as ai_parseResponse from "../ai/parseResponse.js";
import type * as ai_pricing from "../ai/pricing.js";
import type * as ai_promptBuilder from "../ai/promptBuilder.js";
import type * as ai_queries from "../ai/queries.js";
import type * as ai_saveGenerated from "../ai/saveGenerated.js";
import type * as ai_types from "../ai/types.js";
import type * as auth from "../auth.js";
import type * as billing from "../billing.js";
import type * as comments from "../comments.js";
import type * as crons from "../crons.js";
import type * as dailySchedule from "../dailySchedule.js";
import type * as deliverables from "../deliverables.js";
import type * as emailNotifications from "../emailNotifications.js";
import type * as emailPreferences from "../emailPreferences.js";
import type * as emails from "../emails.js";
import type * as http from "../http.js";
import type * as lib_activity_helpers from "../lib/activity_helpers.js";
import type * as lib_email_templates from "../lib/email_templates.js";
import type * as lib_notification_helpers from "../lib/notification_helpers.js";
import type * as lib_permissions from "../lib/permissions.js";
import type * as lib_plans from "../lib/plans.js";
import type * as notifications from "../notifications.js";
import type * as phases from "../phases.js";
import type * as projectMembers from "../projectMembers.js";
import type * as projects from "../projects.js";
import type * as research from "../research.js";
import type * as seed from "../seed.js";
import type * as subscriptions from "../subscriptions.js";
import type * as tasks from "../tasks.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  activity: typeof activity;
  admin: typeof admin;
  "ai/enhanceDescription": typeof ai_enhanceDescription;
  "ai/generateResearch": typeof ai_generateResearch;
  "ai/generateStructure": typeof ai_generateStructure;
  "ai/generateTasks": typeof ai_generateTasks;
  "ai/llmClient": typeof ai_llmClient;
  "ai/orchestrator": typeof ai_orchestrator;
  "ai/parseResponse": typeof ai_parseResponse;
  "ai/pricing": typeof ai_pricing;
  "ai/promptBuilder": typeof ai_promptBuilder;
  "ai/queries": typeof ai_queries;
  "ai/saveGenerated": typeof ai_saveGenerated;
  "ai/types": typeof ai_types;
  auth: typeof auth;
  billing: typeof billing;
  comments: typeof comments;
  crons: typeof crons;
  dailySchedule: typeof dailySchedule;
  deliverables: typeof deliverables;
  emailNotifications: typeof emailNotifications;
  emailPreferences: typeof emailPreferences;
  emails: typeof emails;
  http: typeof http;
  "lib/activity_helpers": typeof lib_activity_helpers;
  "lib/email_templates": typeof lib_email_templates;
  "lib/notification_helpers": typeof lib_notification_helpers;
  "lib/permissions": typeof lib_permissions;
  "lib/plans": typeof lib_plans;
  notifications: typeof notifications;
  phases: typeof phases;
  projectMembers: typeof projectMembers;
  projects: typeof projects;
  research: typeof research;
  seed: typeof seed;
  subscriptions: typeof subscriptions;
  tasks: typeof tasks;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
