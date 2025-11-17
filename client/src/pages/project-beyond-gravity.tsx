/* eslint-disable import/no-extraneous-dependencies, @repo/internal/fs/filename-pattern-match, @atlaskit/ui-styling-standard/enforce-style-prop, @atlassian/tangerine/import/entry-points, @atlaskit/ui-styling-standard/no-global-styles */
import { useState, useEffect, useCallback, useRef, useLayoutEffect, useMemo } from "react";

import AppProvider from "@atlaskit/app-provider";
import Avatar from "@atlaskit/avatar";
import Button, { IconButton } from "@atlaskit/button/new";
import Checkbox from "@atlaskit/checkbox";
import DropdownMenu, {
  DropdownItem,
  DropdownItemGroup,
} from "@atlaskit/dropdown-menu";
import AddIcon from "@atlaskit/icon/core/add";
import ArrowRightIcon from "@atlaskit/icon/core/arrow-right";
import CalendarIcon from "@atlaskit/icon/core/calendar";
import CheckboxCheckedIcon from "@atlaskit/icon/core/checkbox-checked";
import ChevronDownIcon from "@atlaskit/icon/core/chevron-down";
import ChevronLeftIcon from "@atlaskit/icon/core/chevron-left";
import ChevronRightIcon from "@atlaskit/icon/core/chevron-right";
import CrossIcon from "@atlaskit/icon/core/cross";
import DeleteIcon from "@atlaskit/icon/core/delete";
import EditIcon from "@atlaskit/icon/core/edit";
import EyeOpenIcon from "@atlaskit/icon/core/eye-open";
import PersonIcon from "@atlaskit/icon/core/person";
import TaskIcon from "@atlaskit/icon/core/task";
import RefreshIcon from "@atlaskit/icon/core/refresh";
import SearchIcon from "@atlaskit/icon/core/search";
import CustomizeIcon from "@atlaskit/icon/core/customize";
import TableColumnsDistributeIcon from "@atlaskit/icon/core/table-columns-distribute";
import ShowMoreHorizontalIcon from "@atlaskit/icon/core/show-more-horizontal";
import LinkExternalIcon from "@atlaskit/icon/core/link-external";
import GrowDiagonalIcon from "@atlaskit/icon/core/grow-diagonal";
import ShrinkDiagonalIcon from "@atlaskit/icon/core/shrink-diagonal";
import LightbulbIcon from "@atlaskit/icon/core/lightbulb";
import DataNumberIcon from "@atlaskit/icon/core/data-number";
import AtlassianIntelligenceIcon from "@atlaskit/icon/core/atlassian-intelligence";
import QuestionCircleIcon from "@atlaskit/icon/core/question-circle";
// Work item type icons - Using existing and available icons
import BugIcon from "@atlaskit/icon/core/bug";
import PageIcon from "@atlaskit/icon/core/page";
import FlagIcon from "@atlaskit/icon/core/flag-filled";
import ListBulletedIcon from "@atlaskit/icon/core/list-bulleted";
import FilterIcon from "@atlaskit/icon/core/filter";
import Lozenge from "@atlaskit/lozenge";
import { Main } from "@atlaskit/navigation-system/layout/main";
import { Root as PageLayoutRoot } from "@atlaskit/navigation-system/layout/root";
import Textfield from "@atlaskit/textfield";
import TextArea from "@atlaskit/textarea";
import Tabs, { Tab, TabList } from "@atlaskit/tabs";
import Toggle from "@atlaskit/toggle";
import { token } from "@atlaskit/tokens";
import Select from "@atlaskit/select";
import { Label } from "@atlaskit/form";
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

import { ProjectHeader } from "../components/project-header";
import { SideNavigation } from "../components/side-navigation";
import { TopNavigation } from "../components/top-navigation";
import { ViewControlBar } from "../components/view-control-bar";
import type { FilterState } from "../components/filter-flyout";
import { FilterPopover } from "../components/filter-popover";
import { ViewSettingsPanel } from "../components/view-settings-panel";
import { AvatarStack } from "../components/avatar-stack";
import { ListView } from "../components/views/list-view";
import { BoardView } from "../components/views/board-view";
import { CalendarView } from "../components/views/calendar-view";
import { TimelineView } from "../components/views/timeline-view";
import { FormsView } from "../components/views/forms-view";
import { BacklogView } from "../components/views/backlog-view";
import { resolveFeatureFlags } from "../utils/feature-flags";
import { ThemeWrapper } from "../utils/theme-wrapper";
import { generateSpaceAvatar } from "../utils/space-utils";
import { useJiraData, useFilteredWorkItems, updateWorkItemStatus } from "../contexts/jira-data";
import type { WorkItem, FilterConfig } from "@shared/types";

import "../styles/globals.css";

resolveFeatureFlags();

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

const sampleIssues: Issue[] = [
  {
    id: "4",
    key: "BG-4",
    title: "Create landing page design",
    status: "To Do",
    assignee: "Sarah Chen",
    description: "Design and develop a modern, responsive landing page that showcases our product's key features and benefits. The page should include a hero section, feature highlights, customer testimonials, and a clear call-to-action.",
    startDate: "Mar 1, 2025",
    dueDate: "Mar 15, 2025",
    spend: 5000,
    specialness: 8.5,
    forecasted: 6000,
    comments: [
      {
        author: "Mike Johnson",
        time: "2 hours ago",
        text: "Looking good! The hero section design is coming along nicely. Let's make sure we add the customer testimonials section by end of day.",
      },
      {
        author: "Sarah Chen",
        time: "5 hours ago",
        text: "Started working on the responsive design. Mobile view is looking great so far!",
      },
    ],
  },
  {
    id: "5",
    key: "BG-5",
    title: "Develop email campaign template",
    status: "To Do",
    assignee: "Alex Martinez",
    description: "Create a professional and engaging email template for our upcoming product launch campaign. The template should be mobile-responsive, include dynamic content blocks, and follow our brand guidelines.",
    startDate: "Mar 3, 2025",
    dueDate: "Mar 18, 2025",
    spend: 3200,
    specialness: 6.2,
    forecasted: 4500,
    comments: [
      {
        author: "Emily Rodriguez",
        time: "1 day ago",
        text: "Please make sure to include A/B testing variations for the subject line and call-to-action buttons.",
      },
      {
        author: "Alex Martinez",
        time: "2 days ago",
        text: "I've reviewed the requirements. Will start with the desktop version first, then optimize for mobile.",
      },
    ],
  },
  {
    id: "6",
    key: "BG-6",
    title: "Social media strategy planning",
    status: "To Do",
    assignee: "Jordan Lee",
    description: "Develop a comprehensive social media strategy for Q2 2025. Include platform selection, content calendar, engagement tactics, and KPI measurements. Focus on increasing brand awareness and community engagement.",
    startDate: "Mar 5, 2025",
    dueDate: "Mar 22, 2025",
    spend: 7500,
    specialness: 9.1,
    forecasted: 8000,
    comments: [
      {
        author: "Mike Johnson",
        time: "3 hours ago",
        text: "Let's prioritize Instagram and LinkedIn based on our target audience analysis.",
      },
      {
        author: "Jordan Lee",
        time: "1 day ago",
        text: "Gathering data from our previous campaigns to inform the strategy. Should have initial draft by next week.",
      },
    ],
  },
  {
    id: "7",
    key: "BG-7",
    title: "Brand guidelines documentation",
    status: "To Do",
    assignee: "Taylor Kim",
    description: "Create comprehensive brand guidelines documentation covering logo usage, color palette, typography, tone of voice, and visual style. This will serve as the single source of truth for all brand-related decisions.",
    startDate: "Mar 8, 2025",
    dueDate: "Mar 25, 2025",
    spend: 4100,
    specialness: 7.8,
    forecasted: 5000,
    comments: [
      {
        author: "Sarah Chen",
        time: "4 hours ago",
        text: "Make sure to include examples of correct and incorrect usage for each guideline section.",
      },
      {
        author: "Taylor Kim",
        time: "1 day ago",
        text: "Working on the color palette section. Will need design team review before finalizing.",
      },
    ],
  },
  {
    id: "8",
    key: "BG-8",
    title: "Market research analysis",
    status: "To Do",
    assignee: "Casey Wong",
    description: "Conduct in-depth market research to identify trends, opportunities, and potential challenges in our target markets. Analyze customer demographics, buying behaviors, and competitive landscape to inform our product roadmap.",
    startDate: "Mar 10, 2025",
    dueDate: "Mar 28, 2025",
    spend: 12000,
    specialness: 9.5,
    forecasted: 15000,
    comments: [
      {
        author: "Emily Rodriguez",
        time: "6 hours ago",
        text: "Can you also include data on emerging markets in Southeast Asia? That could be valuable for our expansion plans.",
      },
      {
        author: "Casey Wong",
        time: "2 days ago",
        text: "Survey responses are coming in strong. Already have 500+ participants.",
      },
    ],
  },
  {
    id: "9",
    key: "BG-9",
    title: "Competitor analysis report",
    status: "To Do",
    assignee: "Morgan Patel",
    description: "Prepare a detailed competitive analysis report examining our top 5 competitors. Include their product offerings, pricing strategies, market positioning, strengths, weaknesses, and recent developments. Provide actionable insights for our strategic planning.",
    startDate: "Mar 15, 2025",
    dueDate: "Apr 2, 2025",
    spend: 6800,
    specialness: 8.3,
    forecasted: 8500,
    comments: [
      {
        author: "Mike Johnson",
        time: "5 hours ago",
        text: "Focus on their recent product launches and how they've been received by the market.",
      },
      {
        author: "Morgan Patel",
        time: "1 day ago",
        text: "I've identified the key competitors. Now diving deep into their pricing models and customer reviews.",
      },
    ],
  },
];

function IssueCard({ issue, index, onClick }: { issue: Issue; index: number; onClick?: (issue: Issue) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: issue.id,
    data: { issue },
  });

  // Helper function to get status appearance based on status text
  const getStatusAppearance = (status: string): "default" | "success" | "inprogress" | "removed" => {
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, '-');
    
    if (normalizedStatus === 'done') {
      return "success"; // Green
    } else if (normalizedStatus === 'in-progress' || normalizedStatus === 'blocked' || normalizedStatus === 'in-review') {
      return "inprogress"; // Blue
    } else if (normalizedStatus === 'to-do' || normalizedStatus === 'todo') {
      return "default"; // Gray
    }
    
    // Default fallback
    return "default";
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={{
          height: "0",
          marginBottom: "0",
          opacity: 0,
          overflow: "hidden",
        }}
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        backgroundColor: token("elevation.surface"),
        border: `${token("border.width")} solid ${token("color.border")}`,
        borderRadius: token("border.radius"),
        padding: token("space.150"),
        marginBottom: token("space.100"),
        cursor: "grab",
      }}
      onClick={() => onClick?.(issue)}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = token("color.background.neutral.subtle.hovered");
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = token("elevation.surface");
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
        {issue.title}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: token("space.075") }}>
          <CheckboxCheckedIcon label="" size="small" color={token("color.icon.accent.blue")} />
          <span
            style={{
              fontSize: "14px",
              color: token("color.text"),
              fontWeight: 500,
            }}
          >
            {issue.key}
          </span>
        </div>
        <Lozenge appearance={getStatusAppearance(issue.status)} isBold={false}>
          <span style={{ fontSize: "11px" }}>{issue.status}</span>
        </Lozenge>
      </div>
    </div>
  );
}

function BoardColumn({ title, issues, onIssueClick, status }: { title: string; issues: Issue[]; onIssueClick?: (issue: Issue) => void; status: string }) {
  const [isCreating, setIsCreating] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  const handleCreateClick = () => {
    setIsCreating(true);
  };

  const handleCancel = () => {
    setIsCreating(false);
    setNewTaskTitle("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      console.log("Create task:", newTaskTitle);
      setNewTaskTitle("");
      setIsCreating(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(event.target as Node)) {
        handleCancel();
      }
    };

    if (isCreating) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isCreating]);

  // Helper function to get status appearance based on status text
  const getStatusAppearance = (status: string): "default" | "success" | "inprogress" | "removed" => {
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, '-');
    
    if (normalizedStatus === 'done') {
      return "success"; // Green
    } else if (normalizedStatus === 'in-progress' || normalizedStatus === 'blocked' || normalizedStatus === 'in-review') {
      return "inprogress"; // Blue
    } else if (normalizedStatus === 'to-do' || normalizedStatus === 'todo') {
      return "default"; // Gray
    }
    
    // Default fallback
    return "default";
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        flex: 1,
        minWidth: "320px",
        maxWidth: "320px",
        backgroundColor: isOver ? token("color.background.selected") : token("elevation.surface.sunken"),
        display: "flex",
        flexDirection: "column",
        height: "fit-content",
        border: `1px solid ${isOver ? token("color.border.selected") : token("color.border")}`,
        borderRadius: "8px",
        transition: "background-color 0.2s ease, border-color 0.2s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: token("space.100"),
          padding: token("space.200"),
        }}
      >
        <span
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: token("color.text"),
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {title}
        </span>
        <Lozenge appearance={getStatusAppearance(status)}>{issues.length}</Lozenge>
      </div>
      <div
        style={{
          padding: `0 4px ${token("space.200")}`,
          overflowY: "auto",
          maxHeight: "calc(100vh - 320px)",
        }}
      >
        {issues.length > 0 && (
          <>
            {issues.map((issue, index) => (
              <IssueCard key={issue.id} issue={issue} index={parseInt(issue.id) - 1} onClick={onIssueClick} />
            ))}
          </>
        )}

        {isCreating ? (
          <form ref={formRef} onSubmit={handleSubmit}>
            <div
              className="create-task-form"
              style={{
                backgroundColor: token("elevation.surface"),
                border: `2px solid ${token("color.border.brand")}`,
                borderRadius: token("border.radius"),
                padding: token("space.200"),
                marginTop: issues.length > 0 ? token("space.100") : "0",
              }}
            >
              <div style={{ position: "relative" }}>
                <div style={{ 
                  border: "none",
                  padding: 0,
                }}>
                  <Textfield
                    placeholder="What needs to be done?"
                    value={newTaskTitle}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTaskTitle(e.target.value)}
                    autoFocus
                  />
                </div>
                <style>{`
                  .create-task-form [data-ds--text-field--container],
                  .create-task-form [data-ds--text-field--container]:hover,
                  .create-task-form [data-ds--text-field--container]:focus-within {
                    border: none !important;
                    background: transparent !important;
                    box-shadow: none !important;
                  }
                  .create-task-form input,
                  .create-task-form input:hover,
                  .create-task-form input:focus,
                  .create-task-form input:active,
                  .create-task-form input:focus-visible {
                    border: none !important;
                    background: transparent !important;
                    outline: none !important;
                    box-shadow: none !important;
                  }
                  .create-task-form input::before,
                  .create-task-form input::after {
                    border: none !important;
                  }
                `}</style>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: token("space.100"),
                  marginTop: token("space.150"),
                }}
              >
                <IconButton
                  icon={CheckboxCheckedIcon}
                  label="Status"
                  appearance="subtle"
                  spacing="compact"
                />
                <IconButton
                  icon={ChevronDownIcon}
                  label="More options"
                  appearance="subtle"
                  spacing="compact"
                />
                <IconButton
                  icon={CalendarIcon}
                  label="Due date"
                  appearance="subtle"
                  spacing="compact"
                />
                <IconButton
                  icon={PersonIcon}
                  label="Assign"
                  appearance="subtle"
                  spacing="compact"
                />
                <div style={{ flex: 1 }} />
                <IconButton
                  icon={ArrowRightIcon}
                  label="Submit"
                  appearance="primary"
                  spacing="compact"
                  type="submit"
                />
              </div>
            </div>
          </form>
        ) : (
          <button
            onClick={handleCreateClick}
            style={{
              display: "flex",
              alignItems: "center",
              gap: token("space.075"),
              backgroundColor: "transparent",
              border: "none",
              color: token("color.text.subtle"),
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
              padding: token("space.100"),
              marginTop: issues.length > 0 ? token("space.050") : "0",
            }}
          >
            <AddIcon label="" size="small" />
            Create
          </button>
        )}
      </div>
    </div>
  );
}

function CreateFieldDrawer({ 
  isOpen, 
  onClose, 
  onCreateColumn 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onCreateColumn: (name: string, formula: string) => void;
}) {
  const [fieldType, setFieldType] = useState<any>(null);
  const [fieldName, setFieldName] = useState("");
  const [fieldDescription, setFieldDescription] = useState("");
  const [formula, setFormula] = useState("");
  const [selectedTab, setSelectedTab] = useState(0);
  const [showFieldSelector, setShowFieldSelector] = useState(false);
  const [fieldSearchText, setFieldSearchText] = useState("");
  const [cursorPosition, setCursorPosition] = useState({ top: 0, left: 0 });
  const [triggerStart, setTriggerStart] = useState(0);
  const [selectedFieldIndex, setSelectedFieldIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const availableFields = [
    { name: "Spend", description: "Actual cost of work", icon: DataNumberIcon },
    { name: "Specialness", description: "Just how special it is", icon: DataNumberIcon },
    { name: "Speed level", description: "How super duper fast it is", icon: DataNumberIcon },
    { name: "Forecasted", description: "Predicted budget", icon: DataNumberIcon },
  ];

  const fieldTypeOptions = [
    { label: "Text", value: "text" },
    { label: "Short text", value: "shorttext" },
    { label: "Paragraph", value: "paragraph" },
    { label: "Date", value: "date" },
    { label: "Number", value: "number" },
    { label: "Formula", value: "formula" },
    { label: "Timestamp", value: "timestamp" },
    { label: "People", value: "people" },
  ];

  const handleCreate = () => {
    console.log("Creating field:", { 
      fieldType, 
      fieldName, 
      fieldDescription, 
      formula,
      isFormula: fieldType?.value === "formula",
      hasName: !!fieldName,
      hasFormula: !!formula
    });

    if (fieldType?.value === "formula" && fieldName && formula) {
      console.log("Calling onCreateColumn with:", fieldName, formula);
      onCreateColumn(fieldName, formula);
    } else {
      console.log("Conditions not met for formula creation");
    }

    setFieldName("");
    setFieldDescription("");
    setFormula("");
    setFieldType(null);
    onClose();
  };

  const getCursorCoordinates = (element: HTMLTextAreaElement, position: number) => {
    const div = document.createElement('div');
    const style = window.getComputedStyle(element);

    div.style.position = 'absolute';
    div.style.visibility = 'hidden';
    div.style.whiteSpace = 'pre-wrap';
    div.style.wordWrap = 'break-word';
    div.style.font = style.font;
    div.style.padding = style.padding;
    div.style.border = style.border;
    div.style.width = style.width;
    div.style.lineHeight = style.lineHeight;

    const textBeforeCursor = element.value.substring(0, position);
    div.textContent = textBeforeCursor;

    const span = document.createElement('span');
    span.textContent = '|';
    div.appendChild(span);

    document.body.appendChild(div);

    const coordinates = {
      top: span.offsetTop,
      left: span.offsetLeft,
    };

    document.body.removeChild(div);
    return coordinates;
  };

  const handleFormulaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const cursorPos = e.target.selectionStart;
    setFormula(newValue);

    const textBeforeCursor = newValue.substring(0, cursorPos);
    const lastChars = textBeforeCursor.slice(-2);
    const lastChar = textBeforeCursor.slice(-1);

    const triggers = ['{s', '{S', 's', 'S'];
    let matchedTrigger = '';
    let startPos = cursorPos;

    if (lastChars === '{s' || lastChars === '{S') {
      matchedTrigger = lastChars.substring(1).toLowerCase();
      startPos = cursorPos - 2;
      setShowFieldSelector(true);
      setFieldSearchText(matchedTrigger);
      setTriggerStart(startPos);
      setSelectedFieldIndex(0);

      const coords = getCursorCoordinates(e.target, cursorPos);
      setCursorPosition({ top: coords.top, left: coords.left });
    } else if (lastChar === 's' || lastChar === 'S') {
      const charBeforeS = textBeforeCursor.slice(-2, -1);
      if (charBeforeS === '' || charBeforeS === ' ' || charBeforeS === '\n') {
        matchedTrigger = lastChar.toLowerCase();
        startPos = cursorPos - 1;
        setShowFieldSelector(true);
        setFieldSearchText(matchedTrigger);
        setTriggerStart(startPos);
        setSelectedFieldIndex(0);

        const coords = getCursorCoordinates(e.target, cursorPos);
        setCursorPosition({ top: coords.top, left: coords.left });
      }
    } else if (showFieldSelector) {
      const textFromTrigger = newValue.substring(triggerStart, cursorPos);
      const searchText = textFromTrigger.replace(/^{?/, '');

      if (searchText && /^[a-zA-Z\s]*$/.test(searchText)) {
        setFieldSearchText(searchText.toLowerCase());
        setSelectedFieldIndex(0);
        const coords = getCursorCoordinates(e.target, cursorPos);
        setCursorPosition({ top: coords.top, left: coords.left });
      } else {
        setShowFieldSelector(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showFieldSelector || filteredFields.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedFieldIndex((prev) => 
        prev < filteredFields.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedFieldIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleFieldSelect(filteredFields[selectedFieldIndex].name);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setShowFieldSelector(false);
    }
  };

  const handleFieldSelect = (fieldName: string) => {
    if (!textareaRef.current) return;

    const cursorPos = textareaRef.current.selectionStart;
    const beforeTrigger = formula.substring(0, triggerStart);
    const afterCursor = formula.substring(cursorPos);

    const hasBrace = formula[triggerStart] === '{';
    const newFormula = beforeTrigger + `{${fieldName}}` + afterCursor;

    setFormula(newFormula);
    setShowFieldSelector(false);
    setFieldSearchText("");

    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPos = triggerStart + fieldName.length + 2;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  const filteredFields = availableFields.filter(field =>
    field.name.toLowerCase().includes(fieldSearchText)
  );

  const evaluateFormula = (formulaText: string) => {
    try {
      // Use a sample issue for formula evaluation
      const sampleIssue = { 
        id: '1', 
        key: 'ISSUE-1', 
        title: 'Sample', 
        forecasted: 15000, 
        spend: 10000, 
        specialness: 8.5 
      };

      const fieldMapping: { [key: string]: number } = {
        'Forecasted': sampleIssue.forecasted || 0,
        'Spend': sampleIssue.spend || 0,
        'Specialness': sampleIssue.specialness || 0,
      };

      let evaluatedFormula = formulaText;
      const fieldRegex = /\{([^}]+)\}/g;
      const matches = formulaText.match(fieldRegex);

      if (!matches || matches.length === 0) return null;

      matches.forEach(match => {
        const fieldName = match.replace(/[{}]/g, '');
        if (fieldMapping[fieldName] !== undefined) {
          evaluatedFormula = evaluatedFormula.replace(match, String(fieldMapping[fieldName]));
        } else {
          throw new Error(`Unknown field: ${fieldName}`);
        }
      });

      evaluatedFormula = evaluatedFormula.replace(/\s+/g, '');

      if (!/^[\d+\-*/.()]+$/.test(evaluatedFormula)) {
        return null;
      }

      const result = eval(evaluatedFormula);

      return {
        value: result,
        issueKey: sampleIssue.key,
      };
    } catch (error) {
      return null;
    }
  };

  const formulaPreview = evaluateFormula(formula);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: "48px",
        right: 0,
        width: "440px",
        minWidth: "420px",
        height: "calc(100vh - 48px)",
        backgroundColor: token("elevation.surface"),
        borderLeft: `1px solid ${token("color.border")}`,
        zIndex: 500,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: token("space.200"),
          borderBottom: `1px solid ${token("color.border")}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
          <span style={{ 
            fontSize: "20px",
            fontWeight: 500,
            color: token("color.text"),
          }}>
            Create field
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: token("space.050") }}>
          <IconButton
            icon={CrossIcon}
            label="Close"
            appearance="subtle"
            onClick={onClose}
          />
        </div>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: token("space.300"),
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: token("space.200") }}>
          <p
            style={{
              fontSize: "12px",
              color: token("color.text.subtle"),
              margin: 0,
            }}
          >
            Required fields are marked with an asterisk*
          </p>

          <div>
            <Label htmlFor="field-type">Field type*</Label>
            <Select
              inputId="field-type"
              options={fieldTypeOptions}
              value={fieldType}
              onChange={setFieldType}
              placeholder="Select field type"
            />
          </div>

          <div>
            <Label htmlFor="field-name">Field name*</Label>
            <Textfield
              id="field-name"
              value={fieldName}
              onChange={(e) => setFieldName((e.target as HTMLInputElement).value)}
            />
          </div>

          <div>
            <Label htmlFor="field-description">Field description</Label>
            <Textfield
              id="field-description"
              value={fieldDescription}
              onChange={(e) => setFieldDescription((e.target as HTMLInputElement).value)}
            />
          </div>

          {fieldType?.value === "formula" && (
            <div>
              <Tabs
                onChange={(index) => setSelectedTab(index)}
                selected={selectedTab}
                id="formula-tabs"
              >
                <TabList>
                  <Tab>Formula</Tab>
                  <Tab>Format</Tab>
                </TabList>
              </Tabs>

              <div style={{ marginTop: token("space.200") }}>
                {selectedTab === 0 && (
                  <div style={{ position: "relative" }}>
                    <div style={{ position: "relative" }}>
                      <TextArea
                        ref={textareaRef}
                        id="formula-input"
                        value={formula}
                        onChange={handleFormulaChange}
                        onKeyDown={handleKeyDown}
                        placeholder="[Amount] * [Price]"
                        minimumRows={3}
                      />

                      {formulaPreview && (
                        <div
                          style={{
                            position: "absolute",
                            bottom: "8px",
                            left: "8px",
                            right: "8px",
                            padding: `${token("space.050")} ${token("space.100")}`,
                            backgroundColor: token("color.background.neutral.subtle"),
                            borderRadius: "3px",
                            fontSize: "12px",
                            color: token("color.text.subtle"),
                            pointerEvents: "none",
                          }}
                        >
                          Preview: <span style={{ fontWeight: 600, color: token("color.text") }}>
                            {formulaPreview.value.toLocaleString()}
                          </span> from <span style={{ color: token("color.text") }}>{formulaPreview.issueKey}</span>
                        </div>
                      )}
                    </div>

                    {showFieldSelector && filteredFields.length > 0 && (
                      <div
                        style={{
                          position: "absolute",
                          top: `${cursorPosition.top + 24}px`,
                          left: `${cursorPosition.left}px`,
                          zIndex: 1000,
                          backgroundColor: token("elevation.surface.overlay"),
                          borderRadius: "3px",
                          boxShadow: token("elevation.shadow.overlay"),
                          minWidth: "280px",
                          maxWidth: "320px",
                          padding: token("space.050"),
                        }}
                      >
                        {filteredFields.map((field, index) => {
                          const FieldIcon = field.icon;
                          const isSelected = index === selectedFieldIndex;
                          return (
                            <div
                              key={index}
                              onClick={() => handleFieldSelect(field.name)}
                              onMouseEnter={() => setSelectedFieldIndex(index)}
                              style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: token("space.100"),
                                padding: `${token("space.100")} ${token("space.150")}`,
                                cursor: "pointer",
                                borderRadius: "3px",
                                backgroundColor: isSelected 
                                  ? token("color.background.selected") 
                                  : "transparent",
                              }}
                            >
                              <div style={{ marginTop: "2px" }}>
                                <FieldIcon label="" LEGACY_size="small" />
                              </div>
                              <div style={{ flex: 1 }}>
                                <div
                                  style={{
                                    fontSize: "14px",
                                    fontWeight: 500,
                                    color: token("color.text"),
                                    marginBottom: "2px",
                                  }}
                                >
                                  {field.name}
                                </div>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    color: token("color.text.subtlest"),
                                  }}
                                >
                                  {field.description}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        <div
                          style={{
                            borderTop: `1px solid ${token("color.border")}`,
                            marginTop: token("space.050"),
                            paddingTop: token("space.050"),
                          }}
                        >
                          <div
                            style={{
                              padding: `${token("space.100")} ${token("space.150")}`,
                              cursor: "pointer",
                              borderRadius: "3px",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = token("color.background.neutral.hovered");
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}
                          >
                            <div
                              style={{
                                fontSize: "12px",
                                color: token("color.link"),
                                display: "flex",
                                alignItems: "center",
                                gap: token("space.050"),
                              }}
                            >
                              View all supported functions and fields
                              <LinkExternalIcon label="" LEGACY_size="small" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div style={{ 
                      marginTop: token("space.100"),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between"
                    }}>
                      <Button
                        appearance="default"
                        onClick={() => {
                          console.log("Generate formula clicked");
                        }}
                        iconBefore={AtlassianIntelligenceIcon}
                      >
                        Generate formula
                      </Button>
                      <IconButton
                        icon={QuestionCircleIcon}
                        label="Help"
                        appearance="subtle"
                        onClick={() => {
                          console.log("Help clicked");
                        }}
                      />
                    </div>
                  </div>
                )}

                {selectedTab === 1 && (
                  <div style={{ padding: token("space.200"), color: token("color.text.subtle") }}>
                    Format options will be available here
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: token("space.100"),
          padding: `${token("space.200")} ${token("space.300")}`,
          borderTop: `1px solid ${token("color.border")}`,
        }}
      >
        <Button appearance="subtle" onClick={onClose}>
          Cancel
        </Button>
        <Button appearance="primary" onClick={handleCreate}>
          Create field
        </Button>
      </div>
    </div>
  );
}


function IssueSidePanel({ 
  issue, 
  onClose, 
  isSidebarCollapsed, 
  panelWidth, 
  setPanelWidth, 
  isFullscreen, 
  setIsFullscreen 
}: { 
  issue: Issue | null; 
  onClose: () => void; 
  isSidebarCollapsed: boolean;
  panelWidth: number;
  setPanelWidth: (width: number) => void;
  isFullscreen: boolean;
  setIsFullscreen: (fullscreen: boolean) => void;
}) {
  const [isResizing, setIsResizing] = useState(false);
  const [activeActivityTab, setActiveActivityTab] = useState(0);
  const [currentStatus, setCurrentStatus] = useState(issue?.status || "To Do");
  
  // Update status when issue changes
  useEffect(() => {
    if (issue) {
      setCurrentStatus(issue.status);
    }
  }, [issue]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing) return;
    const newWidth = window.innerWidth - e.clientX;
    if (newWidth >= 420 && newWidth <= 1200) {
      setPanelWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    setIsResizing(false);
  };

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing]);

  if (!issue) return null;
  
  // Available status transitions
  const availableStatuses = ["To Do", "In Progress", "In Review", "Done", "Blocked"];
  
  const handleStatusChange = (newStatus: string) => {
    setCurrentStatus(newStatus);
    // Here you would typically also update the backend/database
    console.log(`Status changed from ${currentStatus} to ${newStatus}`);
  };

  // Helper function to get status button style based on status
  const getStatusButtonStyle = (status: string) => {
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, '-');
    
    if (normalizedStatus === 'done') {
      return {
        backgroundColor: token("color.background.success.bold"),
        color: token("color.text.inverse"),
        border: "none",
      };
    } else if (normalizedStatus === 'in-progress' || normalizedStatus === 'in-review') {
      return {
        backgroundColor: token("color.background.information.bold"),
        color: token("color.text.inverse"),
        border: "none",
      };
    } else if (normalizedStatus === 'blocked') {
      return {
        backgroundColor: token("color.background.danger.bold"),
        color: token("color.text.inverse"),
        border: "none",
      };
    } else if (normalizedStatus === 'to-do' || normalizedStatus === 'todo') {
      return {
        backgroundColor: token("color.background.neutral"),
        color: token("color.text"),
        border: `1px solid ${token("color.border")}`,
      };
    }
    
    // Default fallback
    return {
      backgroundColor: token("color.background.neutral"),
      color: token("color.text"),
      border: `1px solid ${token("color.border")}`,
    };
  };

  const issueHeader = (
    <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
      <CheckboxCheckedIcon label="" size="small" color={token("color.icon.information")} />
      <span style={{ 
        color: token("color.text"),
        fontSize: "14px",
        fontWeight: 600,
      }}>
        {issue.key}
      </span>
    </div>
  );

  const issueActions = (
    <div style={{ display: "flex", alignItems: "center", gap: token("space.050") }}>
      <IconButton
        icon={LinkExternalIcon}
        label="Open in new window"
        appearance="subtle"
        onClick={() => {}}
      />
      <IconButton
        icon={isFullscreen ? ShrinkDiagonalIcon : GrowDiagonalIcon}
        label={isFullscreen ? "Shrink to panel" : "Expand"}
        appearance="subtle"
        testId="issue-panel-expand-button"
        onClick={() => setIsFullscreen(!isFullscreen)}
      />
      <IconButton
        icon={CrossIcon}
        label="Close"
        appearance="subtle"
        testId="issue-panel-close-button"
        onClick={onClose}
      />
    </div>
  );

  const titleInput = (
    <div style={{ marginBottom: token("space.200") }}>
      <input
        key={issue.id}
        type="text"
        defaultValue={issue.title}
        style={{
          width: "100%",
          border: "none",
          fontSize: "24px",
          fontWeight: 600,
          color: token("color.text"),
          backgroundColor: "transparent",
          padding: `${token("space.100")} 0`,
          outline: "none",
        }}
      />
    </div>
  );

  const descriptionSection = (
    <div>
      <div style={{ 
        fontSize: "12px",
        fontWeight: 600,
        color: token("color.text.subtle"),
        marginBottom: token("space.100"),
        textTransform: "uppercase",
      }}>
        Description
      </div>
      <div 
        style={{
          fontSize: "14px",
          color: token("color.text"),
          lineHeight: "20px",
        }}
      >
        {issue.description || "Add a description..."}
      </div>
    </div>
  );

  const commentsTabContent = (
    <div>
      <div style={{ marginTop: token("space.300") }}>
        <Textfield
          placeholder="Add a comment..."
          elemAfterInput={
            <div style={{ display: "flex", gap: token("space.050"), padding: token("space.050") }}>
              <IconButton
                icon={AddIcon}
                label="Attach"
                appearance="subtle"
                spacing="compact"
              />
            </div>
          }
        />
      </div>

      <div style={{ marginTop: token("space.300"), display: "flex", flexDirection: "column", gap: token("space.300") }}>
        {issue.comments && issue.comments.length > 0 ? (
          issue.comments.map((comment, index) => (
            <div key={index} style={{ display: "flex", gap: token("space.150") }}>
              <Avatar size="small" name={comment.author} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: token("space.100"), marginBottom: token("space.050") }}>
                  <span style={{ fontSize: "14px", fontWeight: 600, color: token("color.text") }}>{comment.author}</span>
                  <span style={{ fontSize: "12px", color: token("color.text.subtle") }}>{comment.time}</span>
                </div>
                <div style={{ fontSize: "14px", color: token("color.text"), lineHeight: "20px" }}>
                  {comment.text}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={{ fontSize: "14px", color: token("color.text.subtle"), fontStyle: "italic" }}>
            No comments yet. Be the first to comment!
          </div>
        )}
      </div>
    </div>
  );

  const historyTabContent = (
    <div style={{ marginTop: token("space.300") }}>
      <div style={{ fontSize: "14px", color: token("color.text.subtle"), fontStyle: "italic" }}>
        No history available
      </div>
    </div>
  );

  const workLogTabContent = (
    <div style={{ marginTop: token("space.300") }}>
      <div style={{ fontSize: "14px", color: token("color.text.subtle"), fontStyle: "italic" }}>
        No work logged yet
      </div>
    </div>
  );

  const propertiesSection = (
    <div style={{ display: "flex", flexDirection: "column", gap: token("space.300") }}>
      <div>
        <DropdownMenu
          trigger={({ triggerRef, ...props }) => (
            <div 
              {...props}
              ref={triggerRef}
              style={{
                display: "inline-block",
                ...getStatusButtonStyle(currentStatus),
                textTransform: "uppercase",
                fontSize: "11px",
                fontWeight: 700,
                padding: `${token("space.050")} ${token("space.150")}`,
                height: "auto",
                minHeight: "20px",
                borderRadius: token("border.radius"),
                cursor: "pointer",
              }}>
              {currentStatus}
            </div>
          )}
        >
          <DropdownItemGroup>
            {availableStatuses.map((status) => (
              <DropdownItem
                key={status}
                onClick={() => handleStatusChange(status)}
              >
                <div style={{
                  display: "inline-block",
                  ...getStatusButtonStyle(status),
                  textTransform: "uppercase",
                  fontSize: "11px",
                  fontWeight: 700,
                  padding: `${token("space.050")} ${token("space.150")}`,
                  height: "auto",
                  minHeight: "20px",
                  borderRadius: token("border.radius"),
                  width: "100%",
                }}>
                  {status}
                </div>
              </DropdownItem>
            ))}
          </DropdownItemGroup>
        </DropdownMenu>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: token("space.200") }}>
        <span style={{ 
          fontSize: "12px",
          fontWeight: 600,
          color: token("color.text.subtle"),
          textTransform: "uppercase",
          minWidth: "80px",
        }}>
          Assignee
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
          <Avatar size="small" name={issue.assignee || "Unassigned"} />
          <span style={{ fontSize: "14px", color: token("color.text") }}>{issue.assignee || "Unassigned"}</span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: token("space.200") }}>
        <span style={{ 
          fontSize: "12px",
          fontWeight: 600,
          color: token("color.text.subtle"),
          textTransform: "uppercase",
          minWidth: "80px",
        }}>
          Due Date
        </span>
        <span style={{ fontSize: "14px", color: token("color.text") }}>{issue.dueDate || "No due date"}</span>
      </div>
    </div>
  );

  const sidePanelContent = (
    <div style={{ 
      flex: 1, 
      overflow: "auto",
      padding: token("space.300"),
    }}>
      {titleInput}
      <div style={{ marginBottom: token("space.300") }}>
        <DropdownMenu
          trigger={({ triggerRef, ...props }) => (
            <div 
              {...props}
              ref={triggerRef}
              style={{
                display: "inline-block",
                ...getStatusButtonStyle(currentStatus),
                textTransform: "uppercase",
                fontSize: "11px",
                fontWeight: 700,
                padding: `${token("space.050")} ${token("space.150")}`,
                height: "auto",
                minHeight: "20px",
                borderRadius: token("border.radius"),
                cursor: "pointer",
              }}>
              {currentStatus}
            </div>
          )}
        >
          <DropdownItemGroup>
            {availableStatuses.map((status) => (
              <DropdownItem
                key={status}
                onClick={() => handleStatusChange(status)}
              >
                <div style={{
                  display: "inline-block",
                  ...getStatusButtonStyle(status),
                  textTransform: "uppercase",
                  fontSize: "11px",
                  fontWeight: 700,
                  padding: `${token("space.050")} ${token("space.150")}`,
                  height: "auto",
                  minHeight: "20px",
                  borderRadius: token("border.radius"),
                  width: "100%",
                }}>
                  {status}
                </div>
              </DropdownItem>
            ))}
          </DropdownItemGroup>
        </DropdownMenu>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: token("space.300") }}>
        {descriptionSection}
        <div style={{ display: "flex", alignItems: "center", gap: token("space.200") }}>
          <span style={{ 
            fontSize: "12px",
            fontWeight: 600,
            color: token("color.text.subtle"),
            textTransform: "uppercase",
            minWidth: "80px",
          }}>
            Assignee
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
            <Avatar size="small" name={issue.assignee || "Unassigned"} />
            <span style={{ fontSize: "14px", color: token("color.text") }}>{issue.assignee || "Unassigned"}</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: token("space.200") }}>
          <span style={{ 
            fontSize: "12px",
            fontWeight: 600,
            color: token("color.text.subtle"),
            textTransform: "uppercase",
            minWidth: "80px",
          }}>
            Due Date
          </span>
          <span style={{ fontSize: "14px", color: token("color.text") }}>{issue.dueDate || "No due date"}</span>
        </div>
        <div>
          <div style={{ 
            fontSize: "12px",
            fontWeight: 600,
            color: token("color.text.subtle"),
            marginBottom: token("space.200"),
            textTransform: "uppercase",
          }}>
            Activity
          </div>
          <Tabs id="activity-tabs">
            <TabList>
              <Tab>Comments</Tab>
              <Tab>History</Tab>
              <Tab>Work log</Tab>
            </TabList>
          </Tabs>
          {commentsTabContent}
        </div>
      </div>
    </div>
  );

  const getActivityTabContent = () => {
    switch (activeActivityTab) {
      case 0:
        return commentsTabContent;
      case 1:
        return historyTabContent;
      case 2:
        return workLogTabContent;
      default:
        return commentsTabContent;
    }
  };

  const modalContent = (
    <div style={{ 
      display: "flex",
      gap: token("space.400"),
      height: "100%",
      overflow: "hidden",
    }}>
      <div style={{ 
        flex: 2,
        overflow: "auto",
        display: "flex",
        flexDirection: "column",
        gap: token("space.300"),
      }}>
        {titleInput}
        {descriptionSection}
        <div>
          <Tabs 
            id="modal-activity-tabs" 
            onChange={(index) => setActiveActivityTab(index)}
            selected={activeActivityTab}
          >
            <TabList>
              <Tab>Comments</Tab>
              <Tab>History</Tab>
              <Tab>Work log</Tab>
            </TabList>
          </Tabs>
          {getActivityTabContent()}
        </div>
      </div>
      <div style={{ 
        flex: 1,
        overflow: "auto",
        borderLeft: `1px solid ${token("color.border")}`,
        paddingLeft: token("space.400"),
      }}>
        {propertiesSection}
      </div>
    </div>
  );

  return (
    <div
      style={{
        position: "fixed",
        top: "48px",
        left: isFullscreen ? (isSidebarCollapsed ? 0 : "280px") : "auto",
        right: 0,
        bottom: 0,
        width: isFullscreen ? "auto" : `${panelWidth}px`,
        minWidth: isFullscreen ? "auto" : "420px",
        backgroundColor: token("elevation.surface"),
        borderLeft: (isFullscreen && !isSidebarCollapsed) || !isFullscreen ? `1px solid ${token("color.border")}` : "none",
        zIndex: isFullscreen ? 510 : 500,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        transition: "left 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1), z-index 0s",
      }}
    >
      {/* Resize handle - only visible when not in fullscreen */}
      {!isFullscreen && (
        <div
          onMouseDown={handleMouseDown}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "4px",
            height: "100%",
            cursor: "ew-resize",
            backgroundColor: "transparent",
            zIndex: 1,
          }}
        />
      )}
      
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "65px",
          paddingLeft: token("space.300"),
          paddingRight: token("space.300"),
          borderBottom: `1px solid ${token("color.border")}`,
        }}
      >
        {issueHeader}
        {issueActions}
      </div>
      
      {/* Content - render fullscreen content when in fullscreen mode, otherwise side panel content */}
      {isFullscreen ? (
        <div
          style={{
            flex: 1,
            overflow: "auto",
            padding: token("space.400"),
          }}
        >
          {modalContent}
        </div>
      ) : (
        sidePanelContent
      )}
    </div>
  );
}

interface ProjectBeyondGravityProps {
  spaceId?: string;
}

export default function ProjectBeyondGravity({ spaceId = "marketing" }: ProjectBeyondGravityProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isChatVisible, setIsChatVisible] = useState(true);
  const [selectedTab, setSelectedTab] = useState("");
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [panelWidth, setPanelWidth] = useState(420);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCreateFieldDrawerOpen, setIsCreateFieldDrawerOpen] = useState(false);
  const [formulaColumns, setFormulaColumns] = useState<FormulaColumn[]>([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(spaceId); // Use prop as default
  const [activeFilters, setActiveFilters] = useState<FilterState>({});
  
  // Update selectedSpaceId when prop changes and reset selectedTab
  useEffect(() => {
    setSelectedSpaceId(spaceId);
    setSelectedTab(""); // Reset selected tab to trigger default view selection
  }, [spaceId]);
  
  // Fetch real data from API
  const { workItems: allWorkItems, spaces, views: allViews, isLoading, refetch } = useJiraData();
  
  // Filter work items by selected space
  const workItems = useMemo(() => {
    const space = spaces.find(s => s.id === selectedSpaceId);
    return space?.workItems || [];
  }, [selectedSpaceId, spaces, allWorkItems]);
  
  // Filter views by selected space and sort by order
  const spaceViews = useMemo(() => {
    return allViews
      .filter(view => view.spaceId === selectedSpaceId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [selectedSpaceId, allViews]);
  
  // Get current space details
  const currentSpace = useMemo(() => {
    return spaces.find(s => s.id === selectedSpaceId);
  }, [selectedSpaceId, spaces]);
  
  // Set default selected tab to last viewed or first view
  useEffect(() => {
    if (spaceViews.length > 0 && !selectedTab) {
      // Try to load last viewed tab from localStorage
      const lastViewedKey = `lastViewedTab-${selectedSpaceId}`;
      const lastViewedTab = localStorage.getItem(lastViewedKey);
      
      if (lastViewedTab && spaceViews.find(v => v.id === lastViewedTab)) {
        setSelectedTab(lastViewedTab);
      } else {
        // Default to first view
        setSelectedTab(spaceViews[0].id);
      }
    }
  }, [spaceViews, selectedTab, selectedSpaceId]);
  
  // Save last viewed tab to localStorage whenever it changes
  useEffect(() => {
    if (selectedTab && selectedSpaceId) {
      const lastViewedKey = `lastViewedTab-${selectedSpaceId}`;
      localStorage.setItem(lastViewedKey, selectedTab);
    }
  }, [selectedTab, selectedSpaceId]);

  useEffect(() => {
    resolveFeatureFlags();
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsCollapsed(!isCollapsed);
  }, [isCollapsed]);

  const toggleChat = useCallback(() => {
    setIsChatVisible(!isChatVisible);
  }, [isChatVisible]);

  const closeChat = useCallback(() => {
    setIsChatVisible(false);
  }, []);

  const handleIssueClick = useCallback((issue: Issue) => {
    setSelectedIssue(issue);
  }, []);

  const closeSidePanel = useCallback(() => {
    setSelectedIssue(null);
  }, []);

  const handleCreateFormulaColumn = useCallback((name: string, formula: string) => {
    setFormulaColumns(prev => [...prev, { name, formula }]);
    setIsCreateFieldDrawerOpen(false);
  }, []);

  const handleViewOrderChange = useCallback(async (viewOrders: { id: string; order: number }[]) => {
    try {
      const response = await fetch(`/api/spaces/${selectedSpaceId}/views/order`, {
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
  }, [selectedSpaceId, refetch]);

  const handleAddView = useCallback(async (viewType: string, viewName: string) => {
    try {
      const response = await fetch('/api/views', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: viewName,
          type: viewType,
          spaceId: selectedSpaceId,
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
  }, [selectedSpaceId, refetch]);

  return (
    <AppProvider
      defaultTheme={{
        typography: "typography-refreshed",
        shape: "shape",
      }}
    >
      <ThemeWrapper>
        <PageLayoutRoot>
          <TopNavigation
            toggleSidebar={toggleSidebar}
            isCollapsed={isCollapsed}
            toggleChat={toggleChat}
          />
          {!isCollapsed ? <SideNavigation /> : null}
          <Main>
            <div
              style={{
                width: (selectedIssue && !isFullscreen) || isCreateFieldDrawerOpen ? `calc(100% - ${isCreateFieldDrawerOpen ? 440 : panelWidth}px)` : "100%",
                transition: "width 0.2s ease",
              }}
            >
              <ProjectHeader
                spaceName={currentSpace?.name || "Workspace"}
                spaceAvatar={generateSpaceAvatar(selectedSpaceId)}
                selectedTab={selectedTab}
                onTabChange={setSelectedTab}
                views={spaceViews}
                breadcrumbs={[
                  { text: "Spaces" }
                ]}
                spaceId={selectedSpaceId}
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
              {/* Render view based on selected view type */}
              {(() => {
                const selectedView = spaceViews.find(v => v.id === selectedTab);
                
                if (!selectedView) return null;
                
                switch (selectedView.type) {
                  case "board":
                    return (
                      <BoardView 
                        onIssueClick={handleIssueClick} 
                        workItems={workItems} 
                        onDataUpdate={refetch}
                        filters={activeFilters}
                        onFiltersChange={setActiveFilters}
                      />
                    );
                  case "list":
                    return (
                      <ListView 
                        onIssueClick={handleIssueClick} 
                        onCreateFieldClick={() => setIsCreateFieldDrawerOpen(true)}
                        formulaColumns={formulaColumns}
                        workItems={workItems}
                        filters={activeFilters}
                        onFiltersChange={setActiveFilters}
                      />
                    );
                  case "calendar":
                    return (
                      <CalendarView 
                        onIssueClick={handleIssueClick} 
                        workItems={workItems}
                        filters={activeFilters}
                        onFiltersChange={setActiveFilters}
                      />
                    );
                  case "timeline":
                    return (
                      <TimelineView 
                        onIssueClick={handleIssueClick} 
                        workItems={workItems}
                        filters={activeFilters}
                        onFiltersChange={setActiveFilters}
                      />
                    );
                  case "forms":
                    return <FormsView />;
                  case "backlog":
                    return <BacklogView onIssueClick={handleIssueClick} />;
                  default:
                    return (
                      <div style={{ padding: token("space.500") }}>
                        <p style={{ color: token("color.text") }}>{selectedView.name} view - {selectedView.type}</p>
                      </div>
                    );
                }
              })()}
            </div>
            </div>
          </Main>
        </PageLayoutRoot>
        <IssueSidePanel 
          issue={selectedIssue} 
          onClose={closeSidePanel} 
          isSidebarCollapsed={isCollapsed}
          panelWidth={panelWidth}
          setPanelWidth={setPanelWidth}
          isFullscreen={isFullscreen}
          setIsFullscreen={setIsFullscreen}
        />
        <CreateFieldDrawer 
          isOpen={isCreateFieldDrawerOpen} 
          onClose={() => setIsCreateFieldDrawerOpen(false)} 
          onCreateColumn={handleCreateFormulaColumn}
        />
      </ThemeWrapper>
    </AppProvider>
  );
}
