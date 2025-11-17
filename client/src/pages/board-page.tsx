import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useParams } from "wouter";
import { useJiraData } from "@/contexts/jira-data";
import { generateSpaceAvatar } from "@/utils/space-utils";

import AppProvider from "@atlaskit/app-provider";
import { Main } from "@atlaskit/navigation-system/layout/main";
import { Root as PageLayoutRoot } from "@atlaskit/navigation-system/layout/root";
import { token } from "@atlaskit/tokens";
import Heading from "@atlaskit/heading";
import Text from "@atlaskit/primitives/text";
import BoardIcon from "@atlaskit/icon/core/board";

import { ThemeWrapper } from "../utils/theme-wrapper";
import { resolveFeatureFlags } from "../utils/feature-flags";
import { TopNavigation } from "../components/top-navigation";
import { SideNavigation } from "../components/side-navigation";
import { ProjectHeader } from "../components/project-header";
import { ViewControlBar } from "../components/view-control-bar";
import { BoardView } from "../components/views/board-view";
import { ListView } from "../components/views/list-view";
import { CalendarView } from "../components/views/calendar-view";
import { TimelineView } from "../components/views/timeline-view";
import { FormsView } from "../components/views/forms-view";
import { BacklogView } from "../components/views/backlog-view";

import { WorkItem, Board, FilterConfig, View } from "@shared/types";

export default function BoardPage() {
  const params = useParams();
  const spaceId = params.spaceId as string;
  const boardId = params.boardId as string;
  
  const [selectedTab, setSelectedTab] = useState<string>("");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isChatVisible, setIsChatVisible] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState<WorkItem | null>(null);
  const [filters, setFilters] = useState<FilterConfig>({});
  const [searchValue, setSearchValue] = useState("");
  const [groupBy, setGroupBy] = useState("Status");
  const [sortBy, setSortBy] = useState("Created");

  const { workItems: allWorkItems, spaces, boards, teams, views: allViews, isLoading, refetch } = useJiraData();

  // Get current board
  const currentBoard = useMemo(() => {
    return boards.find(b => b.id === boardId);
  }, [boardId, boards]);

  // Get current space
  const currentSpace = useMemo(() => {
    return spaces.find(s => s.id === spaceId);
  }, [spaceId, spaces]);

  // Get team for team-based boards
  const currentTeam = useMemo(() => {
    if (currentBoard?.filterCriteria.teamId) {
      return teams.find(t => t.id === currentBoard.filterCriteria.teamId);
    }
    return null;
  }, [currentBoard, teams]);

  // Filter work items based on board criteria
  const boardWorkItems = useMemo(() => {
    if (!currentBoard || !currentSpace) return [];
    
    let filtered = currentSpace.workItems;
    
    // Apply board-specific filters
    if (currentBoard.filterCriteria.teamId) {
      filtered = filtered.filter(item => item.teamId === currentBoard.filterCriteria.teamId);
    }
    
    if (currentBoard.filterCriteria.status && currentBoard.filterCriteria.status.length > 0) {
      filtered = filtered.filter(item => 
        currentBoard.filterCriteria.status!.includes(item.status)
      );
    }
    
    if (currentBoard.filterCriteria.labels && currentBoard.filterCriteria.labels.length > 0) {
      filtered = filtered.filter(item => 
        item.labels.some(label => currentBoard.filterCriteria.labels!.includes(label))
      );
    }
    
    return filtered;
  }, [currentBoard, currentSpace]);

  // Apply additional filters from the control bar
  const filteredWorkItems = useMemo(() => {
    let filtered = [...boardWorkItems];
    
    // Apply additional filters
    if (filters?.assignee && filters.assignee.length > 0) {
      filtered = filtered.filter(item => 
        item.assignee?.name && filters.assignee!.includes(item.assignee.name)
      );
    }
    if (filters?.status && filters.status.length > 0) {
      filtered = filtered.filter(item => filters.status!.includes(item.status));
    }
    if (filters?.type && filters.type.length > 0) {
      filtered = filtered.filter(item => filters.type!.includes(item.type));
    }
    if (filters?.priority && filters.priority.length > 0) {
      filtered = filtered.filter(item => filters.priority!.includes(item.priority));
    }
    if (filters?.labels && filters.labels.length > 0) {
      filtered = filtered.filter(item => 
        item.labels.some(label => filters.labels!.includes(label))
      );
    }
    
    // Apply search filter
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter(item =>
        item.key.toLowerCase().includes(searchLower) ||
        item.title.toLowerCase().includes(searchLower)
      );
    }
    
    return filtered;
  }, [boardWorkItems, filters, searchValue]);

  // Board views - filter views specific to this board and sort by order
  const boardViews = useMemo(() => {
    return allViews
      .filter(view => view.boardId === boardId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [boardId, allViews]);
  
  // Set default selected tab
  useEffect(() => {
    if (boardViews.length > 0 && !selectedTab) {
      // Default to board view for boards
      const boardView = boardViews.find(v => v.type === "board") || boardViews[0];
      setSelectedTab(boardView.id);
    }
  }, [boardViews, selectedTab]);

  useEffect(() => {
    resolveFeatureFlags();
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsCollapsed(!isCollapsed);
  }, [isCollapsed]);

  const toggleChat = useCallback(() => {
    setIsChatVisible(!isChatVisible);
  }, [isChatVisible]);

  const handleIssueClick = useCallback((issue: any) => {
    // Convert Issue format to WorkItem if needed
    const workItem = issue.id && issue.key ? {
      id: issue.id,
      key: issue.key,
      title: issue.title,
      description: issue.description || '',
      status: issue.status === 'To Do' ? 'todo' : 
              issue.status === 'In Progress' ? 'in-progress' : 
              issue.status === 'Done' ? 'done' : 
              issue.status === 'In Review' ? 'review' : 'todo',
      type: 'task' as const,
      priority: 'medium' as const,
      assignee: { id: '1', name: issue.assignee || 'Unassigned', avatar: '' },
      reporter: { id: '1', name: 'System', avatar: '' },
      labels: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sprintId: undefined,
      teamId: undefined,
      dueDate: issue.dueDate ? new Date(issue.dueDate).toISOString() : undefined,
    } : issue;
    
    setSelectedIssue(workItem);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchValue(value);
  }, []);

  const handleFiltersChange = useCallback((newFilters: FilterConfig) => {
    setFilters(newFilters);
  }, []);

  const handleGroupByChange = useCallback((value: string) => {
    setGroupBy(value);
  }, []);

  const handleSortChange = useCallback((value: string) => {
    setSortBy(value);
  }, []);

  const handleAddView = useCallback(async (viewType: string, viewName: string) => {
    if (!currentBoard) return;
    
    try {
      const response = await fetch('/api/views', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: viewName,
          type: viewType,
          spaceId: spaceId,
          boardId: boardId,
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to create view:', response.status, errorText);
        throw new Error(`Failed to create view: ${response.status} ${errorText}`);
      }
      
      const newView = await response.json();
      
      // Refetch views to get the updated list
      refetch();
      
      // Select the newly created view
      setSelectedTab(newView.id);
    } catch (error) {
      console.error('Error creating view:', error instanceof Error ? error.message : String(error));
    }
  }, [boardId, spaceId, refetch, currentBoard]);

  const handleViewOrderChange = useCallback(async (viewOrders: { id: string; order: number }[]) => {
    try {
      const response = await fetch(`/api/spaces/${spaceId}/views/order`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ viewOrders }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update view order');
      }
      
      // Refetch views to get the updated order
      refetch();
    } catch (error) {
      console.error('Error updating view order:', error);
    }
  }, [spaceId, refetch]);

  // Get selected view
  const selectedView = useMemo(() => {
    return boardViews.find(v => v.id === selectedTab);
  }, [boardViews, selectedTab]);


  if (!currentBoard || !currentSpace) {
    return (
      <AppProvider>
        <ThemeWrapper>
          <PageLayoutRoot>
            <TopNavigation
              toggleSidebar={toggleSidebar}
              isCollapsed={isCollapsed}
              toggleChat={toggleChat}
            />
            {!isCollapsed && <SideNavigation />}
            <Main>
              <div style={{ padding: token("space.300") }}>
                <Heading size="large">Board not found</Heading>
              </div>
            </Main>
          </PageLayoutRoot>
        </ThemeWrapper>
      </AppProvider>
    );
  }

  return (
    <AppProvider>
      <ThemeWrapper>
        <PageLayoutRoot>
          <TopNavigation
            toggleSidebar={toggleSidebar}
            isCollapsed={isCollapsed}
            toggleChat={toggleChat}
          />
          {!isCollapsed && <SideNavigation />}
          <Main>
            <div style={{ width: "100%" }}>
              {/* Use ProjectHeader for consistent implementation */}
              <ProjectHeader
                spaceName={currentBoard.name}
                spaceIcon={BoardIcon}
                selectedTab={selectedTab}
                onTabChange={setSelectedTab}
                views={boardViews}
                breadcrumbs={[
                  { text: "Spaces" },
                  { text: currentSpace.name }
                ]}
                spaceId={spaceId}
                onViewOrderChange={handleViewOrderChange}
                onAddView={handleAddView}
              />
              
              <div
                style={{
                  width: "100%",
                  height: "calc(100vh - 200px)",
                  overflowX: "auto",
                  overflowY: "hidden",
                  backgroundColor: token("elevation.surface"),
                }}
              >
                {/* View Content */}
                <div style={{ 
                  flex: 1, 
                  overflow: "auto",
                  backgroundColor: token("color.background.neutral"),
                  position: "relative",
                  height: "100%",
                }}>
                  {(() => {
                    if (!selectedView) return null;
                    
                    switch (selectedView.type) {
                      case "board":
                        return (
                          <BoardView 
                            onIssueClick={handleIssueClick} 
                            workItems={filteredWorkItems} 
                            filters={filters}
                            onFiltersChange={setFilters}
                          />
                        );
                      case "list":
                        return (
                          <ListView 
                            onIssueClick={handleIssueClick}
                            workItems={filteredWorkItems}
                            filters={filters}
                            onFiltersChange={setFilters}
                          />
                        );
                      case "calendar":
                        return (
                          <CalendarView 
                            onIssueClick={handleIssueClick}
                            workItems={filteredWorkItems}
                            filters={filters}
                            onFiltersChange={setFilters}
                          />
                        );
                      case "timeline":
                        return (
                          <TimelineView 
                            onIssueClick={handleIssueClick}
                            workItems={filteredWorkItems}
                            filters={filters}
                            onFiltersChange={setFilters}
                          />
                        );
                      case "forms":
                        return <FormsView />;
                      case "backlog":
                        return <BacklogView onIssueClick={handleIssueClick} />;
                      default:
                        return (
                          <div style={{ padding: token("space.500") }}>
                            <Text>{selectedView.name} view - {selectedView.type}</Text>
                          </div>
                        );
                    }
                  })()}
                </div>
              </div>
            </div>
          </Main>
        </PageLayoutRoot>
      </ThemeWrapper>
    </AppProvider>
  );
}