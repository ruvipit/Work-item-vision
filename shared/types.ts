export interface WorkItem {
  id: string;
  key: string;
  type: "epic" | "story" | "task" | "bug" | "subtask";
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "review" | "done" | "blocked";
  priority: "highest" | "high" | "medium" | "low" | "lowest";
  assignee?: Person;
  reporter: Person;
  labels: string[];
  storyPoints?: number;
  epicKey?: string;
  parentKey?: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  sprint?: string;
  components: string[];
  fixVersions: string[];
  affectsVersions: string[];
  teamId?: string; // Team assignment for the work item
  timeTracking?: {
    originalEstimate?: string;
    remainingEstimate?: string;
    timeSpent?: string;
  };
  customFields?: Record<string, any>;
}

export interface Person {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  leadId?: string;
  memberIds: string[];
  spaceIds: string[]; // Teams can exist in multiple spaces
}

export interface Board {
  id: string;
  spaceId: string;
  name: string;
  // Big B boards - filtered sets of work items
  type: "team" | "status" | "custom";
  filterCriteria: {
    teamId?: string;
    status?: string[];
    labels?: string[];
    customFilter?: Record<string, any>;
  };
  description?: string;
  order: number; // Display order in the navigation
}

export interface Sprint {
  id: string;
  name: string;
  state: "active" | "future" | "closed";
  startDate: string;
  endDate: string;
  goal?: string;
}

export interface Space {
  id: string;
  key: string;
  name: string;
  description: string;
  leadId: string;
  category: "software" | "business" | "service";
  workItems: WorkItem[];
  sprints: Sprint[];
  components: string[];
  versions: Version[];
  team: Person[];
}

export interface Version {
  id: string;
  name: string;
  description?: string;
  released: boolean;
  releaseDate?: string;
  archived: boolean;
}

export interface View {
  id: string;
  name: string;
  type: "list" | "board" | "timeline" | "calendar" | "forms" | "backlog";
  spaceId: string;
  boardId?: string; // Optional - for board-specific views
  order: number; // Display order in tabs
  filters?: FilterConfig;
  groupBy?: string;
  sortBy?: string;
  columns?: string[];
}

export interface FilterConfig {
  status?: string[];
  type?: string[];
  assignee?: string[];
  priority?: string[];
  labels?: string[];
  sprint?: string[];
  searchText?: string;
}

export interface JiraData {
  spaces: Space[];
  people: Person[];
  views: View[];
  teams: Team[];
  boards: Board[];
}