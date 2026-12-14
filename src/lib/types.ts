/**
 * Core TypeScript types for the Deliverable Portal
 */

import type { ClientPreferenceData } from "@/lib/client-preferences";

// ClickUp API response types

export interface ClickUpCustomField {
  id: string;
  name: string;
  type: string;
  type_config?: {
    options?: Array<{
      id: string;
      name: string;
      label?: string;
      orderindex: number;
      color?: string;
    }>;
  };
  value?: string | number | boolean | null;
  value_richtext?: unknown;
}

export interface ClickUpTask {
  id: string;
  name: string;
  status: {
    status: string;
    color: string;
    type: string;
  };
  assignees: Array<{
    id: number;
    username: string;
    email: string;
    profilePicture?: string;
  }>;
  due_date: string | null;
  date_created: string;
  date_updated: string;
  /** Epoch ms strings set by ClickUp when the task enters a closed / done status. */
  date_closed?: string | null;
  date_done?: string | null;
  list: {
    id: string;
    name: string;
  };
  folder: {
    id: string;
    name: string;
  };
  space: {
    id: string;
  };
  custom_fields: ClickUpCustomField[];
  parent?: string | null;
  url: string;
}

// Portal domain types

export interface DeliverableTask {
  id: string;
  name: string;
  status: string;
  statusColor: string;
  assignee?: {
    id: number;
    name: string;
    email: string;
    avatar?: string;
  };
  dueDate: string | null;
  clientName: string;
  projectName: string;
  deliverableType: string;
  department: string;
  listId: string;
  folderId: string;
  clickUpUrl: string;
}

export interface ProjectContact {
  taskId: string;
  name: string;
  email: string;
  role: string; // "Primary", "Standard", "Log"
  slackHandle?: string;
  slackUserId?: string;
}

export interface FeedbackDeadline {
  taskId: string;
  name: string;
  deliverableType: string;
  department: string;
  dueDate: string | null;
  formattedDate: string;
  /** Time-of-day label (e.g. "12:00 PM ET") when the ClickUp due date has a
   *  real time set; empty string for date-only deadlines. */
  timeLabel: string;
}

export interface DeliverySnippetTemplate {
  taskId: string;
  name: string;
  snippet: string; // Template body with [variable] placeholders
  snippetRichText?: unknown; // Quill Delta format
  subjectLine: string;
  deliverableType: string;
  department: string;
  senderEmail: string;
  senderName?: string;
  senderUserId?: number;
  senderProfilePicture?: string;
}

export interface TaskDetail {
  task: DeliverableTask;
  contacts: ProjectContact[];
  feedbackDeadline: FeedbackDeadline | null;
  clientPreference?: ClientPreferenceData | null;
  slackChannelId: string | null;
  slackChannelName?: string;
  projectPlanLink: string | null;
  template: DeliverySnippetTemplate | null;
  reviewLinks: {
    googleDeliverableLink?: string;
    frameReviewLink?: string;
    animaticReviewLink?: string;
    loomReviewLink?: string;
    flexLink?: string;
  };
  revisionRounds: string;
  feedbackWindows: string;
  /** Dropdown options pulled live from ClickUp's field definitions, so the
   *  Scope selects reflect ClickUp without code changes. May be empty if the
   *  field has no options or wasn't returned. */
  revisionRoundOptions?: Array<{ value: string; label: string }>;
  feedbackWindowOptions?: Array<{ value: string; label: string }>;
  versionNotes: string;
}

export interface MergedContent {
  emailContent: string; // Markdown (with contact names)
  slackContent: string; // Markdown (with <@userId> mention tokens, converted to Slack mrkdwn at send time)
  subjectLine: string;
}

export interface DeliveryFormState {
  deliverableType: string;
  reviewLinks: Record<string, string>;
  /** User-customized labels for the standard review-link variables, keyed by
   *  the variable name (e.g. flexLink → "Updated Animatic"). Persisted in
   *  drafts so a label entered before a URL doesn't disappear. */
  linkLabels?: Record<string, string>;
  extraLinks: Array<{ url: string; label: string }>;
  revisionRounds: string;
  feedbackWindows: string;
  versionNotes: string;
  slackChannelId: string;
  /** Scope toggles. Optional so older drafts (saved before these were
   *  persisted) still load. */
  rushedProject?: boolean;
  repeatClient?: boolean;
  /** Minimal-feedback option: adds a "Next Step" bullet to the message, with
   *  an optional name for that step. Optional for older drafts. */
  minimalFeedbackNextStep?: boolean;
  nextStepName?: string;
  /** Soundcheck option: adds the music options link and a paragraph that
   *  explains it. The URL is kept even while the box is unticked; when ticked
   *  it is also sent as `reviewLinks.soundcheckLink` so it is logged with the
   *  delivery's links. Optional for older drafts. */
  soundcheck?: boolean;
  soundcheckLink?: string;
  /** Email vs Slack channel choice. Optional for the same backward-compat
   *  reason; falls back to auto-detection when absent. */
  deliveryMode?: "email" | "slack";
  /** Manually-entered feedback deadline (date "YYYY-MM-DD" + optional time
   *  "HH:MM"). Used for ad-hoc deliveries with no detected deadline, or to
   *  override a detected one. Optional for backward compat with older drafts. */
  manualFeedbackDate?: string;
  manualFeedbackTime?: string;
  editedEmailContent: string | null; // legacy frozen snapshot (kept for server `?? mergedContent`)
  editedSlackContent: string | null;
  editedSubjectLine: string | null;
  // Per-delivery edited template body + subject (with [tokens]); merge runs
  // over these so links/scope stay reactive after editing. Persisted in drafts.
  editedSnippet?: string | null;
  editedSubject?: string | null;
  editedToEmail: string | null;
  editedCcEmails: string | null;
  editedSenderEmail: string | null;
  // Add-on project data (when combining projects)
  addonListId?: string;
  /** Existing delivery-deadline task picked for the add-on (so the send route
   *  completes it instead of creating a duplicate). Absent for manual types. */
  addonTaskId?: string;
  addonDeliverableType?: string;
  addonDepartment?: string;
  addonReviewLinks?: Record<string, string>;
  addonLinkLabels?: Record<string, string>;
  addonRevisionRounds?: string;
  addonFeedbackWindows?: string;
  addonProjectName?: string;
}

export interface SendPayload {
  email_content: string;
  slack_content: string;
  slack_channel: string;
  primary_email: string;
  cc_emails: string;
  email_subject: string;
  sender_email: string;
  post_to_slack: boolean;
  communication_log: string;
  tasks_waiting_count: number;
  tasks_in_progress_count: number;
  tasks_upcoming_count: number;
  task_id: string;
  skip_email_draft?: boolean;
}

export interface SlackChannel {
  id: string;
  name: string;
  isMember: boolean;
  numMembers: number;
  isExtShared: boolean;
  /** is_ext_shared or is_shared: a Slack Connect channel, never an internal target. */
  isShared: boolean;
}

export interface SlackMember {
  id: string;
  name: string;
  realName?: string;
  displayName: string;
  avatar?: string;
}
