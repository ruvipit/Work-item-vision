import type {
  JiraIssue,
  ConfluencePage,
  PinnedItem,
  RecentItem,
  StarredItem,
  AISuggestion,
  Activity,
  User,
  AppState,
} from "./schema";

// Mock Users
export const mockUsers: User[] = [
  {
    id: "user-1",
    name: "Sarah Chen",
    email: "sarah.chen@company.com",
    avatarUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b77c?w=32&h=32&fit=crop&crop=face",
    preferences: {
      sidebarCollapsed: false,
      pinnedSectionExpanded: true,
      aiSuggestionsEnabled: true,
    },
  },
];

export const currentUser = mockUsers[0];

// Mock Jira Issues
export const mockJiraIssues: JiraIssue[] = [
  {
    id: "jira-1",
    key: "PROJ-1234",
    summary: "Implement user authentication flow",
    status: "in-progress",
    assignee: {
      id: "user-2",
      name: "Alex Rodriguez",
      avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
      email: "alex.rodriguez@company.com",
    },
    priority: "high",
    updated: "2025-01-17T14:30:00Z",
    link: "https://company.atlassian.net/browse/PROJ-1234",
    projectName: "Platform Core",
    issueType: "story",
  },
  {
    id: "jira-2",
    key: "PROJ-1235",
    summary: "Fix navigation sidebar responsiveness",
    status: "in-review",
    assignee: {
      id: "user-1",
      name: "Sarah Chen",
      avatarUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b77c?w=32&h=32&fit=crop&crop=face",
      email: "sarah.chen@company.com",
    },
    priority: "medium",
    updated: "2025-01-17T16:45:00Z",
    link: "https://company.atlassian.net/browse/PROJ-1235",
    projectName: "Platform Core",
    issueType: "bug",
  },
  {
    id: "jira-3",
    key: "DESIGN-789",
    summary: "Design system component library updates",
    status: "todo",
    assignee: {
      id: "user-3",
      name: "Jordan Kim",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
      email: "jordan.kim@company.com",
    },
    priority: "low",
    updated: "2025-01-16T09:15:00Z",
    link: "https://company.atlassian.net/browse/DESIGN-789",
    projectName: "Design System",
    issueType: "task",
  },
  {
    id: "jira-4",
    key: "PROJ-1236",
    summary: "Add keyboard shortcuts to navigation",
    status: "done",
    assignee: {
      id: "user-1",
      name: "Sarah Chen",
      avatarUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b77c?w=32&h=32&fit=crop&crop=face",
      email: "sarah.chen@company.com",
    },
    priority: "medium",
    updated: "2025-01-15T11:20:00Z",
    link: "https://company.atlassian.net/browse/PROJ-1236",
    projectName: "Platform Core",
    issueType: "story",
  },
  {
    id: "jira-5",
    key: "API-567",
    summary: "API rate limiting implementation",
    status: "blocked",
    assignee: {
      id: "user-4",
      name: "Maria Santos",
      avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
      email: "maria.santos@company.com",
    },
    priority: "highest",
    updated: "2025-01-17T10:00:00Z",
    link: "https://company.atlassian.net/browse/API-567",
    projectName: "Backend Services",
    issueType: "epic",
  },
];

// Mock Confluence Pages
export const mockConfluencePages: ConfluencePage[] = [
  {
    id: "conf-1",
    title: "Arc Navigation UX Research",
    owner: {
      id: "user-1",
      name: "Sarah Chen",
      avatarUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b77c?w=32&h=32&fit=crop&crop=face",
      email: "sarah.chen@company.com",
    },
    lastUpdated: "2025-01-17T15:30:00Z",
    excerpt: "Research findings on Arc browser's navigation patterns and how we can adopt similar 'glance + quick actions' for pinned items in Atlassian products...",
    link: "https://company.atlassian.net/wiki/spaces/DESIGN/pages/123456/Arc+Navigation+UX+Research",
    spaceName: "Design & Research",
    spaceKey: "DESIGN",
    contentStatus: "current",
  },
  {
    id: "conf-2",
    title: "Q1 2025 Platform Roadmap",
    owner: {
      id: "user-5",
      name: "David Park",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=32&h=32&fit=crop&crop=face",
      email: "david.park@company.com",
    },
    lastUpdated: "2025-01-16T13:45:00Z",
    excerpt: "Our platform roadmap for Q1 2025 includes major improvements to navigation, search, and AI-powered features. Key initiatives focus on user productivity...",
    link: "https://company.atlassian.net/wiki/spaces/PLATFORM/pages/789012/Q1+2025+Platform+Roadmap",
    spaceName: "Platform Team",
    spaceKey: "PLATFORM",
    contentStatus: "current",
  },
  {
    id: "conf-3",
    title: "API Documentation Guidelines",
    owner: {
      id: "user-4",
      name: "Maria Santos",
      avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
      email: "maria.santos@company.com",
    },
    lastUpdated: "2025-01-14T16:20:00Z",
    excerpt: "Best practices for writing comprehensive API documentation that developers love. Includes examples, templates, and style guidelines...",
    link: "https://company.atlassian.net/wiki/spaces/ENG/pages/345678/API+Documentation+Guidelines",
    spaceName: "Engineering",
    spaceKey: "ENG",
    contentStatus: "current",
  },
  {
    id: "conf-4",
    title: "User Interview Insights - Navigation Patterns",
    owner: {
      id: "user-1",
      name: "Sarah Chen",
      avatarUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b77c?w=32&h=32&fit=crop&crop=face",
      email: "sarah.chen@company.com",
    },
    lastUpdated: "2025-01-12T14:10:00Z",
    excerpt: "Key insights from 15 user interviews about current navigation pain points. Users want faster access to frequently used items and contextual actions...",
    link: "https://company.atlassian.net/wiki/spaces/DESIGN/pages/456789/User+Interview+Insights+Navigation+Patterns",
    spaceName: "Design & Research",
    spaceKey: "DESIGN",
    contentStatus: "current",
  },
];

// Mock Pinned Items
export const mockPinnedItems: PinnedItem[] = [
  {
    id: "pin-1",
    type: "jira-issue",
    data: mockJiraIssues[0],
    pinnedAt: "2025-01-17T09:00:00Z",
    pinnedBy: currentUser.id,
    lastAccessed: "2025-01-17T16:30:00Z",
    accessCount: 8,
    position: 0,
  },
  {
    id: "pin-2",
    type: "confluence-page",
    data: mockConfluencePages[0],
    pinnedAt: "2025-01-16T14:20:00Z",
    pinnedBy: currentUser.id,
    lastAccessed: "2025-01-17T15:45:00Z",
    accessCount: 12,
    position: 1,
  },
  {
    id: "pin-3",
    type: "jira-issue",
    data: mockJiraIssues[1],
    pinnedAt: "2025-01-15T11:45:00Z",
    pinnedBy: currentUser.id,
    lastAccessed: "2025-01-17T14:15:00Z",
    accessCount: 5,
    position: 2,
  },
  {
    id: "pin-4",
    type: "confluence-page",
    data: mockConfluencePages[1],
    pinnedAt: "2025-01-10T16:30:00Z",
    pinnedBy: currentUser.id,
    lastAccessed: "2025-01-14T10:20:00Z",
    accessCount: 2,
    position: 3,
  },
];

// Mock Recent Items
export const mockRecentItems: RecentItem[] = [
  {
    id: "recent-1",
    type: "jira-issue",
    data: mockJiraIssues[2],
    lastAccessed: "2025-01-17T16:00:00Z",
    accessCount: 3,
  },
  {
    id: "recent-2",
    type: "confluence-page",
    data: mockConfluencePages[2],
    lastAccessed: "2025-01-17T15:30:00Z",
    accessCount: 1,
  },
  {
    id: "recent-3",
    type: "jira-issue",
    data: mockJiraIssues[3],
    lastAccessed: "2025-01-17T14:45:00Z",
    accessCount: 2,
  },
  {
    id: "recent-4",
    type: "confluence-page",
    data: mockConfluencePages[3],
    lastAccessed: "2025-01-17T13:20:00Z",
    accessCount: 4,
  },
];

// Mock Starred Items
export const mockStarredItems: StarredItem[] = [
  {
    id: "star-1",
    type: "jira-issue",
    data: mockJiraIssues[0],
    starredAt: "2025-01-15T10:00:00Z",
    starredBy: currentUser.id,
    position: 0,
  },
  {
    id: "star-2",
    type: "confluence-page",
    data: mockConfluencePages[0],
    starredAt: "2025-01-14T16:30:00Z",
    starredBy: currentUser.id,
    position: 1,
  },
  {
    id: "star-3",
    type: "jira-issue",
    data: mockJiraIssues[4],
    starredAt: "2025-01-12T09:15:00Z",
    starredBy: currentUser.id,
    position: 2,
  },
];

// Mock AI Suggestions
export const mockAISuggestions: AISuggestion[] = [
  {
    id: "ai-1",
    type: "pin-suggestion",
    itemId: "recent-1",
    reason: "You've accessed this Jira issue 3 times today. Consider pinning it for quick access.",
    confidence: 0.85,
    createdAt: "2025-01-17T16:30:00Z",
    dismissed: false,
  },
  {
    id: "ai-2",
    type: "cleanup-suggestion",
    itemId: "pin-4",
    reason: "This Confluence page hasn't been accessed in 3 days. Consider unpinning to declutter.",
    confidence: 0.72,
    createdAt: "2025-01-17T15:00:00Z",
    dismissed: false,
  },
  {
    id: "ai-3",
    type: "pin-suggestion",
    itemId: "recent-2",
    reason: "This API documentation is frequently referenced by your team. Pin it for easier access.",
    confidence: 0.68,
    createdAt: "2025-01-17T14:20:00Z",
    dismissed: false,
  },
];

// Mock Activities
export const mockActivities: Activity[] = [
  {
    id: "activity-1",
    itemId: "jira-1",
    itemType: "jira-issue",
    action: "view",
    timestamp: "2025-01-17T16:30:00Z",
    userId: currentUser.id,
    metadata: { viewDuration: 45000 },
  },
  {
    id: "activity-2",
    itemId: "conf-1",
    itemType: "confluence-page",
    action: "edit",
    timestamp: "2025-01-17T15:45:00Z",
    userId: currentUser.id,
    metadata: { editType: "content" },
  },
  {
    id: "activity-3",
    itemId: "jira-2",
    itemType: "jira-issue",
    action: "comment",
    timestamp: "2025-01-17T14:20:00Z",
    userId: currentUser.id,
    metadata: { commentLength: 150 },
  },
  {
    id: "activity-4",
    itemId: "jira-1",
    itemType: "jira-issue",
    action: "pin",
    timestamp: "2025-01-17T09:00:00Z",
    userId: currentUser.id,
  },
];

// Initial App State
export const initialAppState: AppState = {
  currentUser,
  pinnedItems: mockPinnedItems,
  recentItems: mockRecentItems,
  starredItems: mockStarredItems,
  aiSuggestions: mockAISuggestions,
  activities: mockActivities,
  hoveredItemId: undefined,
  selectedItemId: undefined,
  glancePanelOpen: false,
};

// Utility functions for generating timestamps
export const generateTimestamp = (daysAgo: number = 0, hoursAgo: number = 0): string => {
  const now = new Date();
  now.setDate(now.getDate() - daysAgo);
  now.setHours(now.getHours() - hoursAgo);
  return now.toISOString();
};

// Utility to find item by ID across all collections
export const findItemById = (itemId: string): { type: string; item: any } | null => {
  // Check Jira issues
  const jiraIssue = mockJiraIssues.find(issue => issue.id === itemId);
  if (jiraIssue) return { type: "jira-issue", item: jiraIssue };

  // Check Confluence pages
  const confluencePage = mockConfluencePages.find(page => page.id === itemId);
  if (confluencePage) return { type: "confluence-page", item: confluencePage };

  return null;
};

// Mock Smart Links AI Summary function
export const generateAISummary = (item: JiraIssue | ConfluencePage): string => {
  if ("key" in item) {
    // Jira issue
    return `This ${item.issueType} is ${item.status} with ${item.priority} priority. ${
      item.assignee ? `Assigned to ${item.assignee.name}.` : "Unassigned."
    } Last updated ${new Date(item.updated).toLocaleDateString()}.`;
  } else {
    // Confluence page
    return `This ${item.spaceName} page was last updated ${new Date(item.lastUpdated).toLocaleDateString()} by ${item.owner.name}. ${item.excerpt.slice(0, 100)}...`;
  }
};