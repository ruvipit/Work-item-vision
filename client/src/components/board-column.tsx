import { useState, useEffect, useRef } from "react";
import { useDroppable } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { token } from "@atlaskit/tokens";
import { IconButton } from "@atlaskit/button/new";
import Lozenge from "@atlaskit/lozenge";
import Textfield from "@atlaskit/textfield";
import CheckboxCheckedIcon from "@atlaskit/icon/core/checkbox-checked";
import ChevronDownIcon from "@atlaskit/icon/core/chevron-down";
import CalendarIcon from "@atlaskit/icon/core/calendar";
import PersonIcon from "@atlaskit/icon/core/person";
import ArrowRightIcon from "@atlaskit/icon/core/arrow-right";
import AddIcon from "@atlaskit/icon/core/add";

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

function IssueCard({ issue, index, onClick }: { issue: Issue; index: number; onClick?: (issue: Issue) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({
    id: issue.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  // Helper function to get status appearance
  const getStatusAppearance = (status: string): "default" | "success" | "inprogress" | "removed" => {
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, '-');
    
    if (normalizedStatus === 'done') {
      return "success"; // Green
    } else if (normalizedStatus === 'in-progress' || normalizedStatus === 'blocked' || normalizedStatus === 'in-review') {
      return "inprogress"; // Blue
    } else if (normalizedStatus === 'to-do' || normalizedStatus === 'todo') {
      return "default"; // Gray
    }
    
    return "default";
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        opacity: isDragging ? 0.5 : 1,
        backgroundColor: token("elevation.surface"),
        border: `${token("border.width")} solid ${token("color.border")}`,
        borderRadius: token("border.radius"),
        padding: token("space.150"),
        marginBottom: token("space.100"),
        marginLeft: token("space.100"),
        marginRight: token("space.100"),
        cursor: onClick ? "pointer" : "grab",
      }}
      {...attributes}
      {...listeners}
      onClick={() => onClick?.(issue)}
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

export function BoardColumn({ title, issues, onIssueClick, status }: { title: string; issues: Issue[]; onIssueClick?: (issue: Issue) => void; status: string }) {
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