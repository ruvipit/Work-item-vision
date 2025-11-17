import { useState } from "react";
import { token } from "@atlaskit/tokens";
import Button, { IconButton } from "@atlaskit/button/new";
import Textfield from "@atlaskit/textfield";
import SearchIcon from "@atlaskit/icon/core/search";
import ChevronDownIcon from "@atlaskit/icon/core/chevron-down";
import ChevronUpIcon from "@atlaskit/icon/core/chevron-up";
import ChevronRightIcon from "@atlaskit/icon/core/chevron-right";
import CrossIcon from "@atlaskit/icon/core/cross";
import CustomizeIcon from "@atlaskit/icon/core/customize";
import ShowMoreHorizontalIcon from "@atlaskit/icon/core/show-more-horizontal";
import AddIcon from "@atlaskit/icon/core/add";
import Lozenge from "@atlaskit/lozenge";
import Avatar from "@atlaskit/avatar";
import Toggle from "@atlaskit/toggle";
import Checkbox from "@atlaskit/checkbox";
import DropdownMenu, {
  DropdownItem,
  DropdownItemGroup,
} from "@atlaskit/dropdown-menu";

interface Issue {
  id: string;
  key: string;
  title: string;
  status: string;
  type?: string;
  priority?: string;
  storyPoints?: string;
  assignee?: string;
  avatarSrc?: string;
  description?: string;
  startDate?: string;
  dueDate?: string;
  comments?: any[];
  createdAt?: string;
  dueDateRaw?: string;
  spend?: number;
  specialness?: number;
  forecasted?: number;
}

export function BacklogView({ onIssueClick }: { onIssueClick?: (issue: Issue) => void }) {
  const [searchValue, setSearchValue] = useState("");
  const [expandedSprints, setExpandedSprints] = useState<Set<string>>(new Set(["sprint6", "sprint7", "backlog"]));
  const [isViewSettingsOpen, setIsViewSettingsOpen] = useState(false);
  
  const [viewSettings, setViewSettings] = useState({
    versionPanel: true,
    epicPanel: false,
    quickFilters: false,
    emptySprints: true,
    density: "default" as "default" | "compact",
    fields: {
      workType: true,
      workItemKey: true,
      version: true,
      epic: true,
      status: true,
      priority: true,
      assignee: true,
    },
  });

  const toggleSprint = (sprintId: string) => {
    const newExpanded = new Set(expandedSprints);
    if (newExpanded.has(sprintId)) {
      newExpanded.delete(sprintId);
    } else {
      newExpanded.add(sprintId);
    }
    setExpandedSprints(newExpanded);
  };

  const sprints = [
    {
      id: "sprint6",
      name: "Sprint 6",
      status: "JN.Aug-Sept",
      issueCount: 5,
      issues: [
        {
          id: "BG-1",
          title: "Make Deer LydiaSource font a prop",
          status: "TO DO",
          priority: "medium",
          storyPoints: "5",
          assignee: "https://randomuser.me/api/portraits/women/20.jpg",
        },
        {
          id: "BG-2",
          title: "publish any new metrics",
          status: "EXPERIMENTS",
          priority: "medium",
          storyPoints: "",
          assignee: "https://randomuser.me/api/portraits/men/47.jpg",
        },
        {
          id: "BG-3",
          title: "To segment or button not don't...",
          status: "IN PROGRESS",
          priority: "medium",
          storyPoints: "5",
          assignee: "https://randomuser.me/api/portraits/women/55.jpg",
        },
        {
          id: "BG-4",
          title: "Implement persistent storage",
          status: "DONE",
          priority: "medium",
          storyPoints: "",
          assignee: "https://randomuser.me/api/portraits/men/18.jpg",
        },
      ],
    },
    {
      id: "sprint7",
      name: "Sprint 7",
      status: "Get Add Area",
      issueCount: 10,
      issues: [],
    },
    {
      id: "backlog",
      name: "Backlog",
      status: "14 work items",
      issueCount: 14,
      issues: [
        {
          id: "BG-5",
          title: "Change all originSource for all Moon...",
          status: "TO DO",
          priority: "medium",
          storyPoints: "",
          assignee: "https://randomuser.me/api/portraits/women/81.jpg",
        },
        {
          id: "BG-7",
          title: "publish any new metrics",
          status: "TO DO",
          priority: "medium",
          storyPoints: "",
          assignee: "https://randomuser.me/api/portraits/men/64.jpg",
        },
        {
          id: "BG-8",
          title: "A ticket plan should be created for S...",
          status: "TO DO",
          priority: "medium",
          storyPoints: "",
          assignee: "https://randomuser.me/api/portraits/women/29.jpg",
        },
      ],
    },
  ];

  const epics = [
    { id: "no-epic", name: "No epic", color: token("color.text.subtle") },
    { id: "gouda", name: "Gouda", color: "#8B7FF4" },
    { id: "cheddar", name: "Cheddar", color: "#8B7FF4" },
  ];

  const getStatusAppearance = (status: string): "success" | "inprogress" | "new" | "removed" | "default" => {
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, '-');
    
    if (normalizedStatus === 'done') {
      return "success"; // Green
    } else if (normalizedStatus === 'in-progress' || normalizedStatus === 'blocked' || normalizedStatus === 'in-review' || normalizedStatus === 'experiments') {
      return "inprogress"; // Blue
    } else if (normalizedStatus === 'to-do' || normalizedStatus === 'todo') {
      return "default"; // Gray
    }
    
    // Default fallback
    return "default";
  };

  return (
    <>
    <div style={{ 
      display: "flex", 
      flexDirection: "column", 
      height: "100%", 
      backgroundColor: token("elevation.surface"),
      marginRight: isViewSettingsOpen ? "320px" : "0",
      transition: "margin-right 0.2s ease"
    }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `${token("space.200")} ${token("space.300")}`,
          borderBottom: `1px solid ${token("color.border")}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: token("space.200") }}>
          <div style={{ width: "180px" }}>
            <Textfield
              placeholder="Search backlog"
              value={searchValue}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchValue(e.target.value)}
              isCompact
              elemBeforeInput={
                <div style={{ paddingLeft: token("space.100") }}>
                  <SearchIcon label="" size="small" />
                </div>
              }
              style={{ height: "30px" }}
            />
          </div>

          <DropdownMenu
            trigger={({ triggerRef, ...props }) => (
              <Button
                {...props}
                ref={triggerRef}
                appearance="default"
                iconAfter={ChevronDownIcon}
              >
                Version
              </Button>
            )}
          >
            <DropdownItemGroup>
              <DropdownItem>All versions</DropdownItem>
            </DropdownItemGroup>
          </DropdownMenu>

          <DropdownMenu
            trigger={({ triggerRef, ...props }) => (
              <Button
                {...props}
                ref={triggerRef}
                appearance="default"
                iconAfter={ChevronDownIcon}
              >
                Epic
              </Button>
            )}
          >
            <DropdownItemGroup>
              <DropdownItem>All epics</DropdownItem>
            </DropdownItemGroup>
          </DropdownMenu>

          <DropdownMenu
            trigger={({ triggerRef, ...props }) => (
              <Button
                {...props}
                ref={triggerRef}
                appearance="default"
                iconAfter={ChevronDownIcon}
              >
                Type
              </Button>
            )}
          >
            <DropdownItemGroup>
              <DropdownItem>All types</DropdownItem>
            </DropdownItemGroup>
          </DropdownMenu>

          <DropdownMenu
            trigger={({ triggerRef, ...props }) => (
              <Button
                {...props}
                ref={triggerRef}
                appearance="default"
                iconAfter={ChevronDownIcon}
              >
                Label
              </Button>
            )}
          >
            <DropdownItemGroup>
              <DropdownItem>All labels</DropdownItem>
            </DropdownItemGroup>
          </DropdownMenu>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: token("space.050") }}>
          <IconButton
            icon={CustomizeIcon}
            label="View settings"
            appearance="default"
            onClick={() => setIsViewSettingsOpen(!isViewSettingsOpen)}
          />
          <IconButton
            icon={ShowMoreHorizontalIcon}
            label="More actions"
            appearance="default"
          />
        </div>
      </div>

      {isViewSettingsOpen && (
        <div
          style={{
            position: "fixed",
            top: "48px",
            right: 0,
            width: "320px",
            height: "calc(100vh - 48px)",
            backgroundColor: token("elevation.surface"),
            borderLeft: `1px solid ${token("color.border")}`,
            boxShadow: token("elevation.shadow.overlay"),
            zIndex: 400,
            display: "flex",
            flexDirection: "column",
            overflowY: "auto",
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
            <div style={{ 
              fontSize: "16px", 
              fontWeight: 600, 
              color: token("color.text"),
            }}>
              View settings
            </div>
            <IconButton
              icon={CrossIcon}
              label="Close"
              appearance="subtle"
              onClick={() => setIsViewSettingsOpen(false)}
            />
          </div>

          <div style={{ padding: token("space.200") }}>
            <div style={{ display: "flex", flexDirection: "column", gap: token("space.150") }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Version panel</span>
                <Toggle
                  isChecked={viewSettings.versionPanel}
                  onChange={() => setViewSettings({ ...viewSettings, versionPanel: !viewSettings.versionPanel })}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Epic panel</span>
                <Toggle
                  isChecked={viewSettings.epicPanel}
                  onChange={() => setViewSettings({ ...viewSettings, epicPanel: !viewSettings.epicPanel })}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Quick filters</span>
                <Toggle
                  isChecked={viewSettings.quickFilters}
                  onChange={() => setViewSettings({ ...viewSettings, quickFilters: !viewSettings.quickFilters })}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Empty sprints</span>
                <Toggle
                  isChecked={viewSettings.emptySprints}
                  onChange={() => setViewSettings({ ...viewSettings, emptySprints: !viewSettings.emptySprints })}
                />
              </div>
            </div>

            <div style={{ 
              marginTop: token("space.300"),
              paddingTop: token("space.200"),
              borderTop: `1px solid ${token("color.border")}`,
            }}>
              <div style={{ 
                fontSize: "12px", 
                fontWeight: 600, 
                marginBottom: token("space.150"),
                color: token("color.text.subtle"),
                textTransform: "uppercase",
              }}>
                Density
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: token("space.100") }}>
                <label style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: token("space.100"),
                  cursor: "pointer",
                }}>
                  <input
                    type="radio"
                    checked={viewSettings.density === "default"}
                    onChange={() => setViewSettings({ ...viewSettings, density: "default" })}
                    style={{ cursor: "pointer" }}
                  />
                  <span style={{ fontSize: "14px", color: token("color.text") }}>Default</span>
                </label>
                <label style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: token("space.100"),
                  cursor: "pointer",
                }}>
                  <input
                    type="radio"
                    checked={viewSettings.density === "compact"}
                    onChange={() => setViewSettings({ ...viewSettings, density: "compact" })}
                    style={{ cursor: "pointer" }}
                  />
                  <span style={{ fontSize: "14px", color: token("color.text") }}>Compact</span>
                </label>
              </div>
            </div>

            <div style={{ 
              marginTop: token("space.300"),
              paddingTop: token("space.200"),
              borderTop: `1px solid ${token("color.border")}`,
            }}>
              <div style={{ 
                fontSize: "12px", 
                fontWeight: 600, 
                marginBottom: token("space.150"),
                color: token("color.text.subtle"),
                textTransform: "uppercase",
              }}>
                Fields
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: token("space.150") }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "14px", color: token("color.text") }}>Work type</span>
                  <Toggle
                    isChecked={viewSettings.fields.workType}
                    onChange={() => setViewSettings({ 
                      ...viewSettings, 
                      fields: { ...viewSettings.fields, workType: !viewSettings.fields.workType }
                    })}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "14px", color: token("color.text") }}>Work item key</span>
                  <Toggle
                    isChecked={viewSettings.fields.workItemKey}
                    onChange={() => setViewSettings({ 
                      ...viewSettings, 
                      fields: { ...viewSettings.fields, workItemKey: !viewSettings.fields.workItemKey }
                    })}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "14px", color: token("color.text") }}>Version</span>
                  <Toggle
                    isChecked={viewSettings.fields.version}
                    onChange={() => setViewSettings({ 
                      ...viewSettings, 
                      fields: { ...viewSettings.fields, version: !viewSettings.fields.version }
                    })}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "14px", color: token("color.text") }}>Epic</span>
                  <Toggle
                    isChecked={viewSettings.fields.epic}
                    onChange={() => setViewSettings({ 
                      ...viewSettings, 
                      fields: { ...viewSettings.fields, epic: !viewSettings.fields.epic }
                    })}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "14px", color: token("color.text") }}>Status</span>
                  <Toggle
                    isChecked={viewSettings.fields.status}
                    onChange={() => setViewSettings({ 
                      ...viewSettings, 
                      fields: { ...viewSettings.fields, status: !viewSettings.fields.status }
                    })}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "14px", color: token("color.text") }}>Priority</span>
                  <Toggle
                    isChecked={viewSettings.fields.priority}
                    onChange={() => setViewSettings({ 
                      ...viewSettings, 
                      fields: { ...viewSettings.fields, priority: !viewSettings.fields.priority }
                    })}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "14px", color: token("color.text") }}>Assignee</span>
                  <Toggle
                    isChecked={viewSettings.fields.assignee}
                    onChange={() => setViewSettings({ 
                      ...viewSettings, 
                      fields: { ...viewSettings.fields, assignee: !viewSettings.fields.assignee }
                    })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {viewSettings.epicPanel && (
          <div
            style={{
              width: "200px",
              borderRight: `1px solid ${token("color.border")}`,
              backgroundColor: token("elevation.surface"),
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
              <span style={{ fontWeight: 600, fontSize: "14px" }}>Epic</span>
              <IconButton
                icon={CrossIcon}
                label="Close"
                appearance="subtle"
                spacing="compact"
                onClick={() => setViewSettings({ ...viewSettings, epicPanel: false })}
              />
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: token("space.100") }}>
              {epics.map((epic) => (
                <div
                  key={epic.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: token("space.100"),
                    padding: token("space.100"),
                    cursor: "pointer",
                    borderRadius: "3px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = token("color.background.neutral.subtle.hovered");
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor: epic.color,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: "14px", color: token("color.text") }}>{epic.name}</span>
                  {epic.id !== "no-epic" && (
                    <IconButton
                      icon={ShowMoreHorizontalIcon}
                      label="More"
                      appearance="subtle"
                      spacing="compact"
                    />
                  )}
                </div>
              ))}
              <div style={{ padding: token("space.100") }}>
                <Button iconBefore={AddIcon} appearance="subtle" spacing="compact">
                  Create epic
                </Button>
              </div>
            </div>
          </div>
        )}

        <div style={{ flex: 1, overflowY: "auto", padding: token("space.300") }}>
        {sprints.map((sprint) => (
          <div
            key={sprint.id}
            style={{
              marginBottom: token("space.200"),
              border: `1px solid ${token("color.border")}`,
              borderRadius: "3px",
              backgroundColor: token("elevation.surface"),
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: `${token("space.100")} ${token("space.200")}`,
                backgroundColor: token("color.background.neutral"),
                cursor: "pointer",
              }}
              onClick={() => toggleSprint(sprint.id)}
            >
              <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
                <IconButton
                  icon={expandedSprints.has(sprint.id) ? ChevronDownIcon : ChevronRightIcon}
                  label={expandedSprints.has(sprint.id) ? "Collapse" : "Expand"}
                  appearance="subtle"
                  spacing="compact"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSprint(sprint.id);
                  }}
                />
                <span style={{ fontWeight: 600 }}>{sprint.name}</span>
                <span style={{ color: token("color.text.subtle") }}>({sprint.issueCount} work items)</span>
              </div>
              <Button appearance="subtle" iconBefore={sprint.id === "sprint6" ? undefined : AddIcon} spacing="compact">
                {sprint.id === "sprint6" ? "Complete sprint" : "Create"}
              </Button>
            </div>

            {expandedSprints.has(sprint.id) && (
              <div>
                {sprint.issues.length > 0 ? (
                  sprint.issues.map((issue, index) => (
                    <div
                      key={issue.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: token("space.200"),
                        padding: `${token("space.100")} ${token("space.200")}`,
                        borderTop: index === 0 ? "none" : `1px solid ${token("color.border")}`,
                        cursor: "pointer",
                      }}
                      onClick={() => onIssueClick?.({ id: issue.id, key: issue.id, title: issue.title, status: issue.status })}
                    >
                      <Checkbox isChecked={false} />
                      <span style={{ color: token("color.text.subtle"), minWidth: "60px" }}>{issue.id}</span>
                      <span style={{ flex: 1 }}>{issue.title}</span>
                      {viewSettings.fields.status && (
                        <Lozenge appearance={getStatusAppearance(issue.status)}>{issue.status}</Lozenge>
                      )}
                      {issue.storyPoints && (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "24px",
                            height: "24px",
                            backgroundColor: token("color.background.neutral"),
                            borderRadius: "3px",
                            cursor: "pointer",
                          }}
                          title={`${issue.storyPoints} story points`}
                        >
                          <div style={{ width: "8px", height: "2px", backgroundColor: token("color.text"), borderRadius: "1px" }} />
                        </div>
                      )}
                      {viewSettings.fields.priority && (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "24px",
                            height: "24px",
                            backgroundColor: token("color.background.neutral"),
                            borderRadius: "3px",
                            cursor: "pointer",
                          }}
                          title="Medium priority"
                        >
                          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            <div style={{ width: "12px", height: "2px", backgroundColor: token("color.icon.warning"), borderRadius: "1px" }} />
                            <div style={{ width: "12px", height: "2px", backgroundColor: token("color.icon.warning"), borderRadius: "1px" }} />
                          </div>
                        </div>
                      )}
                      {viewSettings.fields.assignee && (
                        <Avatar size="xsmall" src={issue.assignee} />
                      )}
                    </div>
                  ))
                ) : (
                  <div
                    style={{
                      padding: token("space.300"),
                      textAlign: "center",
                      color: token("color.text.subtle"),
                    }}
                  >
                    Plan a sprint by dragging the sprint footer down below some work items, or by dragging work items here.
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        </div>
      </div>
    </div>

    {isViewSettingsOpen && (
      <div
        style={{
          position: "fixed",
          top: "48px",
          right: 0,
          width: "320px",
          height: "calc(100vh - 48px)",
          backgroundColor: token("elevation.surface"),
          borderLeft: `1px solid ${token("color.border")}`,
          boxShadow: token("elevation.shadow.overlay"),
          zIndex: 400,
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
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
          <div style={{ 
            fontSize: "16px", 
            fontWeight: 600, 
            color: token("color.text"),
          }}>
            View settings
          </div>
          <IconButton
            icon={CrossIcon}
            label="Close"
            appearance="subtle"
            onClick={() => setIsViewSettingsOpen(false)}
          />
        </div>

        <div style={{ padding: token("space.200") }}>
          <div style={{ display: "flex", flexDirection: "column", gap: token("space.150") }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "14px", color: token("color.text") }}>Version panel</span>
              <Toggle
                isChecked={viewSettings.versionPanel}
                onChange={() => setViewSettings({ ...viewSettings, versionPanel: !viewSettings.versionPanel })}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "14px", color: token("color.text") }}>Epic panel</span>
              <Toggle
                isChecked={viewSettings.epicPanel}
                onChange={() => setViewSettings({ ...viewSettings, epicPanel: !viewSettings.epicPanel })}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "14px", color: token("color.text") }}>Quick filters</span>
              <Toggle
                isChecked={viewSettings.quickFilters}
                onChange={() => setViewSettings({ ...viewSettings, quickFilters: !viewSettings.quickFilters })}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "14px", color: token("color.text") }}>Empty sprints</span>
              <Toggle
                isChecked={viewSettings.emptySprints}
                onChange={() => setViewSettings({ ...viewSettings, emptySprints: !viewSettings.emptySprints })}
              />
            </div>
          </div>

          <div style={{ 
            marginTop: token("space.300"),
            paddingTop: token("space.200"),
            borderTop: `1px solid ${token("color.border")}`,
          }}>
            <div style={{ 
              fontSize: "12px", 
              fontWeight: 600, 
              marginBottom: token("space.150"),
              color: token("color.text.subtle"),
              textTransform: "uppercase",
            }}>
              Density
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: token("space.100") }}>
              <label style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: token("space.100"),
                cursor: "pointer",
              }}>
                <input
                  type="radio"
                  checked={viewSettings.density === "default"}
                  onChange={() => setViewSettings({ ...viewSettings, density: "default" })}
                  style={{ cursor: "pointer" }}
                />
                <span style={{ fontSize: "14px", color: token("color.text") }}>Default</span>
              </label>
              <label style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: token("space.100"),
                cursor: "pointer",
              }}>
                <input
                  type="radio"
                  checked={viewSettings.density === "compact"}
                  onChange={() => setViewSettings({ ...viewSettings, density: "compact" })}
                  style={{ cursor: "pointer" }}
                />
                <span style={{ fontSize: "14px", color: token("color.text") }}>Compact</span>
              </label>
            </div>
          </div>

          <div style={{ 
            marginTop: token("space.300"),
            paddingTop: token("space.200"),
            borderTop: `1px solid ${token("color.border")}`,
          }}>
            <div style={{ 
              fontSize: "12px", 
              fontWeight: 600, 
              marginBottom: token("space.150"),
              color: token("color.text.subtle"),
              textTransform: "uppercase",
            }}>
              Fields
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: token("space.150") }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Work type</span>
                <Toggle
                  isChecked={viewSettings.fields.workType}
                  onChange={() => setViewSettings({ 
                    ...viewSettings, 
                    fields: { ...viewSettings.fields, workType: !viewSettings.fields.workType }
                  })}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Work item key</span>
                <Toggle
                  isChecked={viewSettings.fields.workItemKey}
                  onChange={() => setViewSettings({ 
                    ...viewSettings, 
                    fields: { ...viewSettings.fields, workItemKey: !viewSettings.fields.workItemKey }
                  })}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Version</span>
                <Toggle
                  isChecked={viewSettings.fields.version}
                  onChange={() => setViewSettings({ 
                    ...viewSettings, 
                    fields: { ...viewSettings.fields, version: !viewSettings.fields.version }
                  })}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Epic</span>
                <Toggle
                  isChecked={viewSettings.fields.epic}
                  onChange={() => setViewSettings({ 
                    ...viewSettings, 
                    fields: { ...viewSettings.fields, epic: !viewSettings.fields.epic }
                  })}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Status</span>
                <Toggle
                  isChecked={viewSettings.fields.status}
                  onChange={() => setViewSettings({ 
                    ...viewSettings, 
                    fields: { ...viewSettings.fields, status: !viewSettings.fields.status }
                  })}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Priority</span>
                <Toggle
                  isChecked={viewSettings.fields.priority}
                  onChange={() => setViewSettings({ 
                    ...viewSettings, 
                    fields: { ...viewSettings.fields, priority: !viewSettings.fields.priority }
                  })}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "14px", color: token("color.text") }}>Assignee</span>
                <Toggle
                  isChecked={viewSettings.fields.assignee}
                  onChange={() => setViewSettings({ 
                    ...viewSettings, 
                    fields: { ...viewSettings.fields, assignee: !viewSettings.fields.assignee }
                  })}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
