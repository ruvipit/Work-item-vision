import { useState, useEffect, useMemo } from "react";
import { token } from "@atlaskit/tokens";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensors,
  useSensor,
  DragEndEvent,
  DragOverlay,
} from "@dnd-kit/core";
import CheckboxCheckedIcon from "@atlaskit/icon/core/checkbox-checked";
import { ViewControlBar } from "../view-control-bar";
import { ViewSettingsPanel } from "../view-settings-panel";
import { BoardColumn } from "../board-column";
import { WorkItem } from "@shared/types";
import type { FilterState } from "../filter-flyout";

interface Issue {
  id: string;
  key: string;
  title: string;
  status: string;
  assignee: string;
  description: string;
  startDate: string;
  dueDate: string;
  spend: number;
  specialness: number;
  forecasted: number;
  comments: any[];
}

async function updateWorkItemStatus(itemId: string, newStatus: string) {
  try {
    const response = await fetch(`/api/work-items/${itemId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!response.ok) {
      throw new Error('Failed to update status');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating work item status:', error);
    throw error;
  }
}

export function BoardView({ 
  onIssueClick, 
  workItems = [], 
  onDataUpdate, 
  filters,
  onFiltersChange
}: { 
  onIssueClick?: (issue: Issue) => void; 
  workItems?: WorkItem[];
  onDataUpdate?: () => void;
  filters?: FilterState;
  onFiltersChange?: (filters: FilterState) => void;
}) {
  const [filterCount] = useState(1);
  const [groupBy, setGroupBy] = useState("Status");
  const [searchValue, setSearchValue] = useState("");
  
  // Apply filters to work items
  const filteredWorkItems = useMemo(() => {
    let filtered = workItems;
    
    // Apply filters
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
  }, [workItems, filters, searchValue]);

  // Convert filtered WorkItems to Issues format
  const issuesData: Issue[] = filteredWorkItems.map((item: WorkItem) => ({
    id: item.id,
    key: item.key,
    title: item.title,
    status: item.status === 'todo' ? 'To Do' : 
            item.status === 'in-progress' ? 'In Progress' : 
            item.status === 'review' ? 'In Review' : 
            item.status === 'done' ? 'Done' : 'Blocked',
    assignee: item.assignee?.name || 'Unassigned',
    description: item.description || '',
    startDate: item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
    dueDate: item.dueDate ? new Date(item.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
    spend: Math.floor(Math.random() * 10000),
    specialness: Math.random() * 10,
    forecasted: Math.floor(Math.random() * 15000),
    comments: []
  }));
  
  const [issues, setIssues] = useState<Issue[]>(issuesData);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isViewSettingsOpen, setIsViewSettingsOpen] = useState(false);
  
  useEffect(() => {
    setIssues(issuesData);
  }, [workItems]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const columns = [
    { title: "To Do", status: "To Do" },
    { title: "In Progress", status: "In Progress" },
    { title: "Done", status: "Done" },
  ];

  const handleDragStart = (event: DragEndEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const issueId = active.id as string;
    const newStatus = over.id as string;

    // Optimistically update the UI
    setIssues((prevIssues) =>
      prevIssues.map((issue) =>
        issue.id === issueId ? { ...issue, status: newStatus } : issue
      )
    );

    try {
      // Update the status in the backend
      await updateWorkItemStatus(issueId, newStatus);
      
      // Trigger a refresh of the data to sync all views
      if (onDataUpdate) {
        onDataUpdate();
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      // Revert the optimistic update on error
      setIssues(issuesData);
    }
  };

  const activeIssue = activeId ? issues.find((issue) => issue.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div style={{ display: "flex", height: "100%", width: "100%", backgroundColor: token("elevation.surface") }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <ViewControlBar
            searchPlaceholder="Search work"
            onSearchChange={setSearchValue}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            showGroup={true}
            groupByLabel={groupBy}
            onGroupByChange={setGroupBy}
            showViewSettings={true}
            onViewSettingsClick={() => setIsViewSettingsOpen(!isViewSettingsOpen)}
            isViewSettingsOpen={isViewSettingsOpen}
            showMoreActions={true}
          />
          <div
            style={{
              display: "flex",
              gap: token("space.100"),
              flex: 1,
              paddingTop: token("space.200"),
              paddingLeft: "24px",
              paddingRight: "24px",
              paddingBottom: token("space.200"),
              overflowX: "auto",
              minHeight: 0,
            }}
          >
            {columns.map((column) => (
              <BoardColumn
                key={column.status}
                title={column.title}
                status={column.status}
                issues={issues.filter((issue) => issue.status === column.status)}
                onIssueClick={onIssueClick}
              />
            ))}
          </div>
        </div>
        <ViewSettingsPanel 
          isOpen={isViewSettingsOpen} 
          onClose={() => setIsViewSettingsOpen(false)} 
        />
      </div>
      <DragOverlay>
        {activeIssue ? (
          <div
            style={{
              backgroundColor: token("elevation.surface"),
              border: `${token("border.width")} solid ${token("color.border")}`,
              borderRadius: token("border.radius"),
              padding: token("space.150"),
              cursor: "grabbing",
              opacity: 0.9,
              width: "320px",
            }}
          >
            <div
              style={{
                fontSize: "14px",
                color: token("color.text.subtle"),
                marginBottom: token("space.100"),
                fontWeight: 500,
              }}
            >
              {activeIssue.title}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: token("space.075") }}>
              <CheckboxCheckedIcon label="" size="small" color={token("color.icon.accent.blue")} />
              <span
                style={{
                  fontSize: "14px",
                  color: token("color.text"),
                  fontWeight: 500,
                }}
              >
                {activeIssue.key}
              </span>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}