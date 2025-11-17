import { z } from "zod";

// Base Pin Item Schema
export const PinTypeSchema = z.enum(["jira-issue", "confluence-page"]);

// Jira Issue Schema
export const JiraIssueSchema = z.object({
  id: z.string(),
  key: z.string(), // e.g., "PROJ-123"
  summary: z.string(),
  status: z.enum(["todo", "in-progress", "in-review", "done", "blocked"]),
  assignee: z.object({
    id: z.string(),
    name: z.string(),
    avatarUrl: z.string().optional(),
    email: z.string().optional(),
  }).optional(),
  priority: z.enum(["lowest", "low", "medium", "high", "highest"]),
  updated: z.string(), // ISO timestamp
  link: z.string().url(),
  projectName: z.string().optional(),
  issueType: z.enum(["story", "task", "bug", "epic", "subtask"]).default("task"),
});

// Confluence Page Schema
export const ConfluencePageSchema = z.object({
  id: z.string(),
  title: z.string(),
  owner: z.object({
    id: z.string(),
    name: z.string(),
    avatarUrl: z.string().optional(),
    email: z.string().optional(),
  }),
  lastUpdated: z.string(), // ISO timestamp
  excerpt: z.string(),
  link: z.string().url(),
  spaceName: z.string(),
  spaceKey: z.string(),
  contentStatus: z.enum(["current", "draft", "archived"]).default("current"),
});

// Pinned Item Schema
export const PinnedItemSchema = z.object({
  id: z.string(),
  type: PinTypeSchema,
  data: z.union([JiraIssueSchema, ConfluencePageSchema]),
  pinnedAt: z.string(), // ISO timestamp
  pinnedBy: z.string(), // user ID
  lastAccessed: z.string().optional(), // ISO timestamp
  accessCount: z.number().default(0),
  position: z.number(), // for drag-and-drop ordering
});

// Recent Item Schema (for "Recent" section)
export const RecentItemSchema = z.object({
  id: z.string(),
  type: PinTypeSchema,
  data: z.union([JiraIssueSchema, ConfluencePageSchema]),
  lastAccessed: z.string(), // ISO timestamp
  accessCount: z.number().default(1),
});

// Starred Item Schema (for "Starred" section)
export const StarredItemSchema = z.object({
  id: z.string(),
  type: PinTypeSchema,
  data: z.union([JiraIssueSchema, ConfluencePageSchema]),
  starredAt: z.string(), // ISO timestamp
  starredBy: z.string(), // user ID
  position: z.number(), // for drag-and-drop ordering
});

// AI Suggestion Schema
export const AISuggestionSchema = z.object({
  id: z.string(),
  type: z.enum(["pin-suggestion", "cleanup-suggestion"]),
  itemId: z.string(),
  reason: z.string(),
  confidence: z.number().min(0).max(1), // 0-1 confidence score
  createdAt: z.string(), // ISO timestamp
  dismissed: z.boolean().default(false),
});

// Activity Tracking Schema
export const ActivitySchema = z.object({
  id: z.string(),
  itemId: z.string(),
  itemType: PinTypeSchema,
  action: z.enum(["view", "edit", "comment", "pin", "unpin", "star", "unstar"]),
  timestamp: z.string(), // ISO timestamp
  userId: z.string(),
  metadata: z.record(z.any()).optional(), // Additional context
});

// User Schema (simplified for this prototype)
export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  avatarUrl: z.string().optional(),
  preferences: z.object({
    sidebarCollapsed: z.boolean().default(false),
    pinnedSectionExpanded: z.boolean().default(true),
    aiSuggestionsEnabled: z.boolean().default(true),
  }).default({}),
});

// Export types
export type PinType = z.infer<typeof PinTypeSchema>;
export type JiraIssue = z.infer<typeof JiraIssueSchema>;
export type ConfluencePage = z.infer<typeof ConfluencePageSchema>;
export type PinnedItem = z.infer<typeof PinnedItemSchema>;
export type RecentItem = z.infer<typeof RecentItemSchema>;
export type StarredItem = z.infer<typeof StarredItemSchema>;
export type AISuggestion = z.infer<typeof AISuggestionSchema>;
export type Activity = z.infer<typeof ActivitySchema>;
export type User = z.infer<typeof UserSchema>;

// Union type for any content item
export const ContentItemSchema = z.union([JiraIssueSchema, ConfluencePageSchema]);
export type ContentItem = z.infer<typeof ContentItemSchema>;

// App State Schema
export const AppStateSchema = z.object({
  currentUser: UserSchema,
  pinnedItems: z.array(PinnedItemSchema),
  recentItems: z.array(RecentItemSchema),
  starredItems: z.array(StarredItemSchema),
  aiSuggestions: z.array(AISuggestionSchema),
  activities: z.array(ActivitySchema),
  hoveredItemId: z.string().optional(),
  selectedItemId: z.string().optional(),
  glancePanelOpen: z.boolean().default(false),
});

export type AppState = z.infer<typeof AppStateSchema>;

// Insert schemas for forms
export const InsertPinnedItemSchema = PinnedItemSchema.omit({ id: true, pinnedAt: true, accessCount: true });
export const InsertRecentItemSchema = RecentItemSchema.omit({ id: true, lastAccessed: true, accessCount: true });
export const InsertStarredItemSchema = StarredItemSchema.omit({ id: true, starredAt: true });
export const InsertActivitySchema = ActivitySchema.omit({ id: true, timestamp: true });

export type InsertPinnedItem = z.infer<typeof InsertPinnedItemSchema>;
export type InsertRecentItem = z.infer<typeof InsertRecentItemSchema>;
export type InsertStarredItem = z.infer<typeof InsertStarredItemSchema>;
export type InsertActivity = z.infer<typeof InsertActivitySchema>;