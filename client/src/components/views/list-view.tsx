import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Avatar from "@atlaskit/avatar";
import Button, { IconButton } from "@atlaskit/button/new";
import Checkbox from "@atlaskit/checkbox";
import DropdownMenu, {
  DropdownItem,
} from "@atlaskit/dropdown-menu";
import AddIcon from "@atlaskit/icon/core/add";
import RefreshIcon from "@atlaskit/icon/core/refresh";
import SearchIcon from "@atlaskit/icon/core/search";
import TableColumnsDistributeIcon from "@atlaskit/icon/core/table-columns-distribute";
import BugIcon from "@atlaskit/icon/core/bug";
import PageIcon from "@atlaskit/icon/core/page";
import FlagIcon from "@atlaskit/icon/core/flag-filled";
import ListBulletedIcon from "@atlaskit/icon/core/list-bulleted";
import PersonIcon from "@atlaskit/icon/core/person";
import TaskIcon from "@atlaskit/icon/core/task";
import EditIcon from "@atlaskit/icon/core/edit";
import EyeOpenIcon from "@atlaskit/icon/core/eye-open";
import DeleteIcon from "@atlaskit/icon/core/delete";
import CrossIcon from "@atlaskit/icon/core/cross";
import Lozenge from "@atlaskit/lozenge";
import Textfield from "@atlaskit/textfield";
import Tabs, { Tab, TabList } from "@atlaskit/tabs";
import { token } from "@atlaskit/tokens";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  useDraggable,
  useDroppable,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { ViewControlBar } from "../view-control-bar";
import type { FilterState } from "../filter-flyout";
import type { WorkItem } from "@shared/types";

interface Comment {
  author: string;
  time: string;
  text: string;
}

interface Issue {
  id: string;
  key: string;
  title: string;
  status: string;
  type?: string;
  assignee?: string;
  avatarSrc?: string;
  description?: string;
  startDate?: string;
  dueDate?: string;
  comments?: Comment[];
  createdAt?: string;
  dueDateRaw?: string;
  spend?: number;
  specialness?: number;
  forecasted?: number;
}

interface FormulaColumn {
  name: string;
  formula: string;
}

function ColumnConfigurationContent({ 
  onCreateFieldClick,
  visibleColumns,
  onColumnToggle,
  formulaColumns = []
}: { 
  onCreateFieldClick: () => void;
  visibleColumns: { [key: string]: boolean };
  onColumnToggle: (key: string) => void;
  formulaColumns?: FormulaColumn[];
}) {
  const [selectedTab, setSelectedTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const baseColumnOptions = [
    { key: 'work', label: 'Work' },
    { key: 'status', label: 'Status' },
    { key: 'assignee', label: 'Assignee' },
    { key: 'startDate', label: 'Start date' },
    { key: 'dueDate', label: 'Due date' },
    { key: 'category', label: 'Category' },
    { key: 'spend', label: 'Spend', sublabel: 'Number' },
    { key: 'specialness', label: 'Specialness', sublabel: 'Number' },
  ];

  const formulaColumnOptions = formulaColumns.map((col, index) => ({
    key: `formula_${index}`,
    label: col.name,
    sublabel: 'Formula'
  }));

  const columnOptions = [...baseColumnOptions, ...formulaColumnOptions];

  const filteredColumns = columnOptions.filter(col =>
    col.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ width: "340px" }}>
      <div style={{ padding: `${token("space.100")} ${token("space.200")} 0 ${token("space.200")}` }}>
        <Tabs
          id="column-config-tabs"
          onChange={setSelectedTab}
          selected={selectedTab}
        >
          <TabList>
            <Tab>
              <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
                My defaults
                <IconButton
                  icon={RefreshIcon}
                  label="Refresh"
                  appearance="subtle"
                  spacing="compact"
                />
              </div>
            </Tab>
            <Tab>System</Tab>
          </TabList>
        </Tabs>
      </div>

      <div style={{ padding: token("space.200") }}>
        <Textfield
          placeholder="Search columns"
          value={searchQuery}
          onChange={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
          elemBeforeInput={
            <div style={{ paddingLeft: token("space.100") }}>
              <SearchIcon label="" />
            </div>
          }
        />

        <div style={{ marginTop: token("space.200") }}>
          {filteredColumns.map((col) => (
            <div
              key={col.key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: token("space.100"),
                padding: `${token("space.100")} 0`,
              }}
            >
              <Checkbox
                isChecked={visibleColumns[col.key]}
                onChange={() => onColumnToggle(col.key)}
                label={col.label}
              />
              {col.sublabel && (
                <span style={{
                  fontSize: "12px",
                  color: token("color.text.subtle"),
                  marginLeft: token("space.050"),
                }}>
                  {col.sublabel}
                </span>
              )}
            </div>
          ))}
        </div>

        <div style={{ 
          marginTop: token("space.200"),
          paddingTop: token("space.200"),
          borderTop: `1px solid ${token("color.border")}`,
        }}>
          <DropdownItem
            elemBefore={<AddIcon label="" />}
            onClick={onCreateFieldClick}
          >
            Create another
          </DropdownItem>
        </div>
      </div>
    </div>
  );
}

function DraggableColumnHeader({ 
  columnKey, 
  label, 
  width, 
  onResizeStart,
  isResizing 
}: { 
  columnKey: string; 
  label: string; 
  width: number; 
  onResizeStart: (columnKey: string, startX: number) => void;
  isResizing: boolean;
}) {
  const [isHoveringResize, setIsHoveringResize] = useState(false);
  
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: columnKey,
    disabled: isResizing,
  });

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: columnKey,
  });

  const combinedRef = (node: HTMLTableCellElement | null) => {
    setNodeRef(node);
    setDropRef(node);
  };

  const dragListeners = isResizing ? {} : listeners;

  return (
    <th
      ref={combinedRef}
      style={{
        padding: `${token("space.100")} ${token("space.150")}`,
        textAlign: "left",
        fontSize: "12px",
        fontWeight: 600,
        color: token("color.text.subtle"),
        position: "relative",
        userSelect: "none",
        cursor: isDragging ? "grabbing" : "grab",
        opacity: isDragging ? 0.3 : 1,
        backgroundColor: isOver 
          ? token("color.background.selected") 
          : token("color.background.neutral.subtle"),
        borderRight: `1px solid ${token("color.border.disabled")}`,
      }}
      {...attributes}
      {...dragListeners}
    >
      <div style={{ 
        overflow: "hidden", 
        textOverflow: "ellipsis", 
        whiteSpace: "nowrap",
        paddingRight: token("space.100"),
      }}>
        {label}
      </div>
      <div
        style={{
          position: "absolute",
          top: 0,
          right: "-4px",
          width: "8px",
          height: "100%",
          cursor: "col-resize",
          backgroundColor: "transparent",
          zIndex: 10,
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          e.preventDefault();
          onResizeStart(columnKey, e.clientX);
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
          e.preventDefault();
        }}
        onMouseEnter={() => setIsHoveringResize(true)}
        onMouseLeave={() => setIsHoveringResize(false)}
        onClick={(e) => e.stopPropagation()}
        onDragStart={(e) => e.preventDefault()}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: isHoveringResize ? "3px" : "1px",
            height: "100%",
            backgroundColor: isHoveringResize 
              ? token("color.border.brand") 
              : token("color.border.disabled"),
            transition: "all 0.1s ease",
            pointerEvents: "none",
          }}
        />
      </div>
      {isHoveringResize && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            right: "-1.5px",
            width: "3px",
            height: "calc(100vh - 100%)",
            backgroundColor: token("color.border.brand"),
            pointerEvents: "none",
            zIndex: 100,
          }}
        />
      )}
    </th>
  );
}

export function ListView({ 
  onIssueClick, 
  onCreateFieldClick, 
  formulaColumns = [], 
  workItems = [], 
  filters = {},
  onFiltersChange,
}: { 
  onIssueClick?: (issue: Issue) => void;
  onCreateFieldClick?: () => void;
  formulaColumns?: FormulaColumn[];
  workItems?: WorkItem[];
  filters?: FilterState;
  onFiltersChange?: (filters: FilterState) => void;
}) {
  const [searchText, setSearchText] = useState("");
  
  const filteredWorkItems = useMemo(() => {
    let filtered = workItems;
    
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
    
    if (searchText) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(item =>
        item.key.toLowerCase().includes(searchLower) ||
        item.title.toLowerCase().includes(searchLower)
      );
    }
    
    return filtered;
  }, [workItems, filters, searchText]);
  
  const issues: Issue[] = filteredWorkItems.map((item: WorkItem) => ({
    id: item.id,
    key: item.key,
    title: item.title,
    status: item.status === 'todo' ? 'To Do' : 
            item.status === 'in-progress' ? 'In Progress' : 
            item.status === 'review' ? 'In Review' : 
            item.status === 'done' ? 'Done' : 'Blocked',
    assignee: item.assignee?.name || 'Unassigned',
    avatarSrc: item.assignee?.avatar || '',
    description: item.description || '',
    startDate: item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
    dueDate: item.dueDate ? new Date(item.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
    spend: Math.floor(Math.random() * 10000),
    specialness: Math.random() * 10,
    forecasted: Math.floor(Math.random() * 15000),
    comments: []
  }));
  
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [visibleColumns, setVisibleColumns] = useState<{ [key: string]: boolean }>(() => {
    const initial: { [key: string]: boolean } = {
      work: true,
      status: true,
      assignee: true,
      startDate: true,
      dueDate: true,
      category: false,
      spend: false,
      specialness: false,
    };
    formulaColumns.forEach((_, index) => {
      initial[`formula_${index}`] = true;
    });
    return initial;
  });

  const [columnOrder, setColumnOrder] = useState<string[]>([
    'work',
    'status',
    'assignee',
    'startDate',
    'dueDate',
    'category',
    'spend',
    'specialness',
  ]);

  const [columnWidths, setColumnWidths] = useState<{ [key: string]: number }>({
    work: 300,
    status: 150,
    assignee: 150,
    startDate: 150,
    dueDate: 150,
    category: 150,
    spend: 120,
    specialness: 120,
  });

  const [resizingColumn, setResizingColumn] = useState<string | null>(null);
  const [resizeStartX, setResizeStartX] = useState(0);
  const [resizeStartWidth, setResizeStartWidth] = useState(0);
  
  const prevFormulaColumnsLength = useRef(0);

  useEffect(() => {
    if (formulaColumns.length === 0 || formulaColumns.length === prevFormulaColumnsLength.current) return;
    
    prevFormulaColumnsLength.current = formulaColumns.length;
    
    setVisibleColumns((prev) => {
      const updated = { ...prev };
      formulaColumns.forEach((_, index) => {
        const key = `formula_${index}`;
        if (!(key in updated)) {
          updated[key] = true;
        }
      });
      return updated;
    });

    setColumnOrder((prev) => {
      const newOrder = [...prev];
      formulaColumns.forEach((_, index) => {
        const key = `formula_${index}`;
        if (!newOrder.includes(key)) {
          newOrder.push(key);
        }
      });
      return newOrder;
    });

    setColumnWidths((prev) => {
      const updated = { ...prev };
      formulaColumns.forEach((_, index) => {
        const key = `formula_${index}`;
        if (!(key in updated)) {
          updated[key] = 150;
        }
      });
      return updated;
    });
  }, [formulaColumns]);

  const toggleRow = (id: string) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const toggleAll = () => {
    if (selectedRows.size === issues.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(issues.map(issue => issue.id)));
    }
  };

  const handleClearSelection = () => {
    setSelectedRows(new Set());
  };

  const handleColumnToggle = (key: string) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev],
    }));
  };

  const evaluateFormula = (formula: string, issue: Issue): string => {
    try {
      let expression = formula;

      const fieldMap: Record<string, number> = {
        'Spend': issue.spend || 0,
        'Specialness': issue.specialness || 0,
      };

      const fieldPattern = /\{([^}]+)\}/g;
      expression = expression.replace(fieldPattern, (match, fieldName) => {
        const value = fieldMap[fieldName.trim()];
        return value !== undefined ? String(value) : '0';
      });

      const safeExpression = expression.replace(/[^0-9+\-*/.() ]/g, '');
      const result = Function(`"use strict"; return (${safeExpression})`)();

      return Number.isFinite(result) ? result.toFixed(1) : '0';
    } catch (error) {
      return 'Error';
    }
  };

  const handleResizeStart = (columnKey: string, startX: number) => {
    setResizingColumn(columnKey);
    setResizeStartX(startX);
    setResizeStartWidth(columnWidths[columnKey] || 150);
  };

  const handleResizeMove = useCallback((e: PointerEvent) => {
    if (!resizingColumn) return;
    e.preventDefault();
    const diff = e.clientX - resizeStartX;
    const newWidth = Math.max(48, resizeStartWidth + diff);
    setColumnWidths((prev) => ({
      ...prev,
      [resizingColumn]: newWidth,
    }));
  }, [resizingColumn, resizeStartX, resizeStartWidth]);

  const handleResizeEnd = useCallback(() => {
    setResizingColumn(null);
  }, []);

  useEffect(() => {
    if (resizingColumn) {
      const moveHandler = (e: PointerEvent) => handleResizeMove(e);
      const upHandler = () => handleResizeEnd();
      
      window.addEventListener('pointermove', moveHandler, { capture: true });
      window.addEventListener('pointerup', upHandler, { capture: true });
      window.addEventListener('pointercancel', upHandler, { capture: true });
      
      return () => {
        window.removeEventListener('pointermove', moveHandler, { capture: true });
        window.removeEventListener('pointerup', upHandler, { capture: true });
        window.removeEventListener('pointercancel', upHandler, { capture: true });
      };
    }
  }, [resizingColumn, handleResizeMove, handleResizeEnd]);

  const [activeColumn, setActiveColumn] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: { active: { id: string | number } }) => {
    setActiveColumn(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setColumnOrder((prev) => {
        const oldIndex = prev.indexOf(active.id as string);
        const newIndex = prev.indexOf(over.id as string);
        const newOrder = [...prev];
        const [removed] = newOrder.splice(oldIndex, 1);
        newOrder.splice(newIndex, 0, removed);
        return newOrder;
      });
    }
    setActiveColumn(null);
  };

  const getColumnLabel = (columnKey: string): string => {
    if (columnKey.startsWith('formula_')) {
      const index = parseInt(columnKey.replace('formula_', ''));
      return formulaColumns[index]?.name || columnKey;
    }
    const labels: { [key: string]: string } = {
      work: 'Work',
      status: 'Status',
      assignee: 'Assignee',
      startDate: 'Start date',
      dueDate: 'Due date',
      category: 'Category',
      spend: 'Spend',
      specialness: 'Specialness',
    };
    return labels[columnKey] || columnKey;
  };

  const getStatusAppearance = (status: string): "default" | "success" | "inprogress" | "removed" => {
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, '-');
    
    if (normalizedStatus === 'done') {
      return "success";
    } else if (normalizedStatus === 'in-progress' || normalizedStatus === 'blocked' || normalizedStatus === 'in-review') {
      return "inprogress";
    } else if (normalizedStatus === 'to-do' || normalizedStatus === 'todo') {
      return "default";
    }
    
    return "default";
  };

  const getWorkItemTypeIcon = (issue: Issue) => {
    const issueType = issue.type || 'task';
    
    const iconWrapper = (icon: React.ReactElement) => (
      <div style={{ 
        width: "16px", 
        height: "16px", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center",
        flexShrink: 0,
      }}>
        {icon}
      </div>
    );
    
    switch (issueType.toLowerCase()) {
      case 'bug':
        return iconWrapper(<BugIcon label="" size="small" color={token("color.icon.danger")} />);
      case 'story':
        return iconWrapper(<PageIcon label="" size="small" color={token("color.icon.success")} />);
      case 'epic':
        return iconWrapper(<FlagIcon label="" size="small" color={token("color.icon.discovery")} />);
      case 'subtask':
        return iconWrapper(<ListBulletedIcon label="" size="small" color={token("color.icon.subtle")} />);
      case 'task':
      default:
        return iconWrapper(<TaskIcon label="" size="small" color={token("color.icon.accent.blue")} />);
    }
  };

  const renderCellContent = (columnKey: string, issue: Issue) => {
    if (columnKey === 'work') {
      return (
        <div 
          style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: token("space.100"),
            cursor: "pointer",
            overflow: "hidden",
            width: "100%",
          }}
          onClick={() => onIssueClick?.(issue)}
        >
          {getWorkItemTypeIcon(issue)}
          <span style={{ 
            color: token("color.link"),
            fontSize: "14px",
            fontWeight: 500,
            flexShrink: 0,
          }}>
            {issue.key}
          </span>
          <span style={{ 
            color: token("color.text"),
            fontSize: "14px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            flexShrink: 1,
            minWidth: 0,
          }}>
            {issue.title}
          </span>
        </div>
      );
    }
    if (columnKey === 'status') {
      return <Lozenge appearance={getStatusAppearance(issue.status)}>{issue.status}</Lozenge>;
    }
    if (columnKey === 'assignee') {
      if (!issue.assignee || issue.assignee === 'Unassigned') {
        return (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: token('space.100') 
          }}>
            <div style={{
              width: "24px",
              height: "24px",
              borderRadius: "50%",
              backgroundColor: token("color.background.neutral.subtle"),
              border: `1px solid ${token("color.border")}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <PersonIcon label="" size="small" color={token("color.icon.subtle")} />
            </div>
            <span>Unassigned</span>
          </div>
        );
      }
      return (
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: token('space.100') 
        }}>
          <Avatar
            size="small"
            src={issue.avatarSrc}
            name={issue.assignee}
          />
          <span>{issue.assignee}</span>
        </div>
      );
    }
    if (columnKey === 'startDate') {
      return issue.startDate || '';
    }
    if (columnKey === 'dueDate') {
      return issue.dueDate || '';
    }
    if (columnKey === 'category') {
      return 'None';
    }
    if (columnKey === 'spend') {
      return issue.spend ? `$${issue.spend.toLocaleString()}` : '';
    }
    if (columnKey === 'specialness') {
      return issue.specialness || '';
    }
    if (columnKey.startsWith('formula_')) {
      const index = parseInt(columnKey.replace('formula_', ''));
      return evaluateFormula(formulaColumns[index]?.formula || '', issue);
    }
    return '';
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div style={{ display: "flex", flexDirection: "column", position: "relative", height: "100%", backgroundColor: token("elevation.surface") }}>
        <ViewControlBar 
          searchPlaceholder="Search work"
          onSearchChange={setSearchText}
          onFiltersChange={onFiltersChange}
          currentFilters={filters}
          showGroup={true}
          showSort={true}
          showViewSwitcher={true}
          showMoreActions={true}
          currentView="list"
        />
        <div style={{ 
          display: "flex",
          flexDirection: "column",
          backgroundColor: token("elevation.surface"),
          marginLeft: "24px",
          marginRight: "24px",
          marginTop: token("space.200"),
          marginBottom: token("space.200"),
          border: `1px solid ${token("color.border")}`,
          borderRadius: "8px",
          overflow: "hidden",
          flex: 1,
          minHeight: 0,
        }}>
          <div style={{ 
            overflowX: "auto",
            overflowY: "auto",
            flex: 1,
          }}>
            <table style={{ 
              width: "100%",
              borderCollapse: "collapse",
              tableLayout: "fixed",
            }}>
              <colgroup>
                <col style={{ width: "40px" }} />
                {columnOrder.map((columnKey) => {
                  if (!visibleColumns[columnKey]) return null;
                  return (
                    <col 
                      key={columnKey} 
                      style={{ width: `${columnWidths[columnKey] || 150}px` }} 
                    />
                  );
                })}
                <col />
              </colgroup>
              <thead>
                <tr style={{ 
                  borderBottom: `1px solid ${token("color.border")}`,
                  backgroundColor: token("color.background.neutral.subtle"),
                }}>
                  <th style={{ 
                    padding: `${token("space.100")} ${token("space.150")}`,
                    textAlign: "left",
                    position: "sticky",
                    left: 0,
                    backgroundColor: token("color.background.neutral.subtle"),
                    zIndex: 2,
                  }}>
                    <Checkbox
                      isChecked={selectedRows.size === issues.length}
                      isIndeterminate={selectedRows.size > 0 && selectedRows.size < issues.length}
                      onChange={toggleAll}
                      label=""
                    />
                  </th>
                  {columnOrder.map((columnKey) => {
                    if (!visibleColumns[columnKey]) return null;
                    return (
                      <DraggableColumnHeader
                        key={columnKey}
                        columnKey={columnKey}
                        label={getColumnLabel(columnKey)}
                        width={columnWidths[columnKey] || 150}
                        onResizeStart={handleResizeStart}
                        isResizing={resizingColumn !== null}
                      />
                    );
                  })}
                  <th style={{ 
                    padding: `${token("space.100")} ${token("space.150")}`,
                    textAlign: "right",
                    position: "sticky",
                    right: 0,
                    backgroundColor: token("color.background.neutral.subtle"),
                    zIndex: 2,
                  }}>
                    <DropdownMenu
                      trigger={({ triggerRef, ...props }) => (
                        <IconButton
                          {...props}
                          ref={triggerRef}
                          icon={TableColumnsDistributeIcon}
                          label="Configure columns"
                          appearance="subtle"
                          spacing="compact"
                        />
                      )}
                    >
                      <ColumnConfigurationContent 
                        onCreateFieldClick={onCreateFieldClick || (() => {})}
                        visibleColumns={visibleColumns}
                        onColumnToggle={handleColumnToggle}
                        formulaColumns={formulaColumns}
                      />
                    </DropdownMenu>
                  </th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => (
                  <tr 
                    key={issue.id}
                    style={{ 
                      borderBottom: `1px solid ${token("color.border")}`,
                      backgroundColor: selectedRows.has(issue.id) 
                        ? token("color.background.selected") 
                        : "transparent",
                    }}
                  >
                    <td style={{ 
                      padding: `${token("space.100")} ${token("space.150")}`,
                      position: "sticky",
                      left: 0,
                      backgroundColor: selectedRows.has(issue.id) 
                        ? token("color.background.selected") 
                        : token("elevation.surface"),
                      zIndex: 1,
                    }}>
                      <Checkbox
                        isChecked={selectedRows.has(issue.id)}
                        onChange={() => toggleRow(issue.id)}
                        label=""
                      />
                    </td>
                    {columnOrder.map((columnKey) => {
                      if (!visibleColumns[columnKey]) return null;
                      return (
                        <td 
                          key={columnKey}
                          style={{ 
                            padding: `${token("space.100")} ${token("space.150")}`,
                            fontSize: "14px",
                            color: token("color.text"),
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <div style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}>
                            {renderCellContent(columnKey, issue)}
                          </div>
                        </td>
                      );
                    })}
                    <td style={{ 
                      position: "sticky",
                      right: 0,
                      backgroundColor: selectedRows.has(issue.id) 
                        ? token("color.background.selected") 
                        : token("elevation.surface"),
                      zIndex: 1,
                    }}></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        <div style={{ 
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `${token("space.100")} ${token("space.150")}`,
          borderTop: `1px solid ${token("color.border")}`,
          backgroundColor: token("color.background.neutral.subtle"),
        }}>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: token("space.075"),
              backgroundColor: "transparent",
              border: "none",
              color: token("color.text"),
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
              padding: 0,
            }}
          >
            <AddIcon label="" size="small" />
            Create
          </button>
          <div style={{ 
            display: "flex",
            alignItems: "center",
            gap: token("space.100"),
            fontSize: "14px",
            color: token("color.text.subtle"),
          }}>
            <span>{issues.length} of {issues.length}</span>
            <IconButton
              icon={RefreshIcon}
              label="Refresh"
              appearance="subtle"
              spacing="compact"
            />
          </div>
        </div>
      </div>

      {selectedRows.size > 0 && (
        <div
          style={{
            position: "fixed",
            bottom: token("space.300"),
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            gap: token("space.150"),
            backgroundColor: token("elevation.surface.overlay"),
            padding: `${token("space.150")} ${token("space.200")}`,
            borderRadius: token("border.radius.200"),
            boxShadow: token("elevation.shadow.overlay"),
            border: `1px solid ${token("color.border")}`,
            zIndex: 400,
          }}
          data-testid="floating-selection-bar"
        >
          <span
            style={{
              fontSize: "14px",
              fontWeight: 600,
              color: token("color.text"),
              marginRight: token("space.100"),
            }}
          >
            {selectedRows.size} selected
          </span>

          <div
            style={{
              width: "1px",
              height: "24px",
              backgroundColor: token("color.border"),
            }}
          />

          <Button
            iconBefore={EditIcon}
            appearance="subtle"
            spacing="compact"
          >
            Edit fields
          </Button>

          <Button
            iconBefore={TaskIcon}
            appearance="subtle"
            spacing="compact"
          >
            Change status
          </Button>

          <Button
            iconBefore={EyeOpenIcon}
            appearance="subtle"
            spacing="compact"
          >
            Watch options
          </Button>

          <Button
            iconBefore={DeleteIcon}
            appearance="subtle"
            spacing="compact"
          >
            Delete
          </Button>

          <div
            style={{
              width: "1px",
              height: "24px",
              backgroundColor: token("color.border"),
            }}
          />

          <IconButton
            icon={CrossIcon}
            label="Close"
            appearance="subtle"
            spacing="compact"
            onClick={handleClearSelection}
          />
        </div>
      )}
      </div>
      <DragOverlay>
        {activeColumn ? (
          <div
            style={{
              padding: `${token("space.100")} ${token("space.150")}`,
              backgroundColor: token("color.background.neutral.subtle"),
              border: `1px solid ${token("color.border")}`,
              borderRadius: "3px",
              fontSize: "12px",
              fontWeight: 600,
              color: token("color.text.subtle"),
              cursor: "grabbing",
              boxShadow: token("elevation.shadow.overlay"),
            }}
          >
            {getColumnLabel(activeColumn)}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
