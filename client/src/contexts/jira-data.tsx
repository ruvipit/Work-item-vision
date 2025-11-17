import { createContext, useContext, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { WorkItem, Space, Person, View, FilterConfig, Team, Board } from "@shared/types";

interface JiraDataContextType {
  workItems: WorkItem[];
  spaces: Space[];
  people: Person[];
  views: View[];
  teams: Team[];
  boards: Board[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

const JiraDataContext = createContext<JiraDataContextType | undefined>(undefined);

export function JiraDataProvider({ children }: { children: ReactNode }) {
  const { data: workItems = [], isLoading: workItemsLoading, error: workItemsError, refetch: refetchWorkItems } = useQuery<WorkItem[]>({
    queryKey: ["/api/work-items"],
    queryFn: async () => {
      const response = await fetch("/api/work-items");
      if (!response.ok) {
        throw new Error("Failed to fetch work items");
      }
      return response.json();
    },
    enabled: true,
  });

  const { data: spaces = [], isLoading: spacesLoading, error: spacesError, refetch: refetchSpaces } = useQuery<Space[]>({
    queryKey: ["/api/spaces"],
    queryFn: async () => {
      const response = await fetch("/api/spaces");
      if (!response.ok) {
        throw new Error("Failed to fetch spaces");
      }
      return response.json();
    },
    enabled: true,
  });

  const { data: people = [], isLoading: peopleLoading, error: peopleError, refetch: refetchPeople } = useQuery<Person[]>({
    queryKey: ["/api/people"],
    queryFn: async () => {
      const response = await fetch("/api/people");
      if (!response.ok) {
        throw new Error("Failed to fetch people");
      }
      return response.json();
    },
    enabled: true,
  });

  const { data: views = [], isLoading: viewsLoading, error: viewsError, refetch: refetchViews } = useQuery<View[]>({
    queryKey: ["/api/views"],
    queryFn: async () => {
      const response = await fetch("/api/views");
      if (!response.ok) {
        throw new Error("Failed to fetch views");
      }
      return response.json();
    },
    enabled: true,
  });

  const { data: teams = [], isLoading: teamsLoading, error: teamsError, refetch: refetchTeams } = useQuery<Team[]>({
    queryKey: ["/api/teams"],
    queryFn: async () => {
      const response = await fetch("/api/teams");
      if (!response.ok) {
        throw new Error("Failed to fetch teams");
      }
      return response.json();
    },
    enabled: true,
  });

  const { data: boards = [], isLoading: boardsLoading, error: boardsError, refetch: refetchBoards } = useQuery<Board[]>({
    queryKey: ["/api/boards"],
    queryFn: async () => {
      const response = await fetch("/api/boards");
      if (!response.ok) {
        throw new Error("Failed to fetch boards");
      }
      return response.json();
    },
    enabled: true,
  });

  const isLoading = workItemsLoading || spacesLoading || peopleLoading || viewsLoading || teamsLoading || boardsLoading;
  const error = workItemsError || spacesError || peopleError || viewsError || teamsError || boardsError;

  const refetch = () => {
    refetchWorkItems();
    refetchSpaces();
    refetchPeople();
    refetchViews();
    refetchTeams();
    refetchBoards();
  };

  return (
    <JiraDataContext.Provider
      value={{
        workItems,
        spaces,
        people,
        views,
        teams,
        boards,
        isLoading,
        error: error as Error | null,
        refetch,
      }}
    >
      {children}
    </JiraDataContext.Provider>
  );
}

export function useJiraData() {
  const context = useContext(JiraDataContext);
  if (context === undefined) {
    throw new Error("useJiraData must be used within a JiraDataProvider");
  }
  return context;
}

// Hook for filtered work items
export function useFilteredWorkItems(filters?: FilterConfig) {
  const queryString = filters ? new URLSearchParams({
    ...(filters.status && { status: filters.status.join(',') }),
    ...(filters.type && { type: filters.type.join(',') }),
    ...(filters.assignee && { assignee: filters.assignee.join(',') }),
    ...(filters.priority && { priority: filters.priority.join(',') }),
    ...(filters.labels && { labels: filters.labels.join(',') }),
    ...(filters.sprint && { sprint: filters.sprint.join(',') }),
    ...(filters.searchText && { search: filters.searchText }),
  }).toString() : '';

  return useQuery({
    queryKey: ["/api/work-items", queryString],
    queryFn: async () => {
      const response = await fetch(`/api/work-items${queryString ? `?${queryString}` : ''}`);
      if (!response.ok) {
        throw new Error("Failed to fetch work items");
      }
      return response.json();
    },
    enabled: true,
  });
}

// Hook for updating work item status
export async function updateWorkItemStatus(workItemId: string, newStatus: string) {
  const response = await fetch(`/api/work-items/${workItemId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ 
      status: newStatus === 'To Do' ? 'todo' : 
              newStatus === 'In Progress' ? 'in-progress' :
              newStatus === 'In Review' ? 'review' :
              newStatus === 'Done' ? 'done' : 'blocked'
    }),
  });
  
  if (!response.ok) {
    throw new Error("Failed to update work item status");
  }
  
  return response.json();
}