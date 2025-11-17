import { useState, useEffect, useMemo } from "react";
import Avatar from "@atlaskit/avatar";
import Badge from "@atlaskit/badge";
import Button from "@atlaskit/button/new";
import Checkbox from "@atlaskit/checkbox";
import Textfield from "@atlaskit/textfield";
import SearchIcon from "@atlaskit/icon/core/search";
import { token } from "@atlaskit/tokens";
import { useJiraData } from "../contexts/jira-data";

export interface FilterState {
  assignee?: string[];
  type?: string[];
  status?: string[];
  priority?: string[];
  labels?: string[];
}

interface FilterField {
  id: string;
  label: string;
  count?: number;
}

interface FilterValue {
  id: string;
  label: string;
  avatar?: string;
  checked?: boolean;
}

const staticFilterFields: FilterField[] = [
  { id: "fix-version", label: "Fix version" },
  { id: "parent", label: "Parent" },
  { id: "sprint", label: "Sprint" },
  { id: "assignee", label: "Assignee" },
  { id: "work-type", label: "Work type" },
  { id: "label", label: "Label" },
  { id: "status", label: "Status" },
  { id: "priority", label: "Priority" },
  { id: "due-date", label: "Due date" },
  { id: "reporter", label: "Reporter" },
];

interface FilterFlyoutProps {
  onClose?: () => void;
  onFiltersChange?: (filters: FilterState) => void;
  currentFilters?: FilterState;
}

export function FilterFlyout({ onClose, onFiltersChange, currentFilters = {} }: FilterFlyoutProps = {}) {
  const { workItems, people } = useJiraData();
  const [selectedField, setSelectedField] = useState<string>("assignee");
  const [searchValue, setSearchValue] = useState("");
  const [filterState, setFilterState] = useState<FilterState>(currentFilters);
  
  // Get selected values for current field
  const selectedValues = useMemo(() => {
    const fieldValues = filterState[selectedField as keyof FilterState];
    return new Set(fieldValues || []);
  }, [selectedField, filterState]);

  // Calculate active filter counts for each field
  const getActiveFilterCount = (fieldId: string): number | undefined => {
    const fieldMapping: { [key: string]: keyof FilterState } = {
      'assignee': 'assignee',
      'work-type': 'type',
      'status': 'status',
      'priority': 'priority',
      'label': 'labels',
    };
    
    const filterKey = fieldMapping[fieldId];
    if (!filterKey) return undefined;
    
    const fieldValues = filterState[filterKey];
    if (!fieldValues || fieldValues.length === 0) return undefined;
    
    return fieldValues.length;
  };

  // Create filter fields with active counts
  const filterFields = useMemo(() => {
    return staticFilterFields.map(field => ({
      ...field,
      count: getActiveFilterCount(field.id)
    }));
  }, [filterState]);

  const handleValueToggle = (valueId: string) => {
    const newSelected = new Set(selectedValues);
    if (newSelected.has(valueId)) {
      newSelected.delete(valueId);
    } else {
      newSelected.add(valueId);
    }
    
    // Update filter state
    const newFilterState = {
      ...filterState,
      [selectedField]: newSelected.size > 0 ? Array.from(newSelected) : undefined
    };
    setFilterState(newFilterState);
    
    // Notify parent of filter changes
    onFiltersChange?.(newFilterState);
  };

  const handleClearAll = () => {
    const clearedFilterState: FilterState = {};
    setFilterState(clearedFilterState);
    onFiltersChange?.(clearedFilterState);
  };

  // Generate dynamic filter values based on selected field
  const filterValues = useMemo(() => {
    switch (selectedField) {
      case "assignee": {
        // Get unique assignees from work items
        const assignees = new Map<string, { id: string; label: string; avatar?: string }>();
        workItems.forEach(item => {
          if (item.assignee && item.assignee.name) {
            if (!assignees.has(item.assignee.name)) {
              assignees.set(item.assignee.name, {
                id: item.assignee.name,
                label: item.assignee.name,
                avatar: item.assignee.avatar
              });
            }
          }
        });
        
        // Also include people from people list who may not have work assigned
        people.forEach(person => {
          if (!assignees.has(person.name)) {
            assignees.set(person.name, {
              id: person.name,
              label: person.name,
              avatar: person.avatar
            });
          }
        });
        
        return Array.from(assignees.values()).map(person => ({
          ...person,
          checked: selectedValues.has(person.id)
        }));
      }
      
      case "type": {
        // Get unique work item types
        const types = new Set<string>();
        workItems.forEach(item => {
          if (item.type) types.add(item.type);
        });
        return Array.from(types).map(type => ({
          id: type,
          label: type.charAt(0).toUpperCase() + type.slice(1),
          checked: selectedValues.has(type)
        }));
      }
      
      case "status": {
        // Get unique statuses
        const statuses = new Set<string>();
        workItems.forEach(item => {
          if (item.status) statuses.add(item.status);
        });
        return Array.from(statuses).map(status => ({
          id: status,
          label: status === 'todo' ? 'To Do' : 
                  status === 'in-progress' ? 'In Progress' : 
                  status === 'review' ? 'In Review' : 
                  status === 'done' ? 'Done' : 'Blocked',
          checked: selectedValues.has(status)
        }));
      }
      
      case "priority": {
        // Get unique priorities
        const priorities = new Set<string>();
        workItems.forEach(item => {
          if (item.priority) priorities.add(item.priority);
        });
        return Array.from(priorities).map(priority => ({
          id: priority,
          label: priority.charAt(0).toUpperCase() + priority.slice(1),
          checked: selectedValues.has(priority)
        }));
      }
      
      case "labels": {
        // Get unique labels
        const labels = new Set<string>();
        workItems.forEach(item => {
          if (item.labels) {
            item.labels.forEach(label => labels.add(label));
          }
        });
        return Array.from(labels).map(label => ({
          id: label,
          label: label,
          checked: selectedValues.has(label)
        }));
      }
      
      default:
        return [];
    }
  }, [selectedField, workItems, people, selectedValues]);
  
  const filteredValues = filterValues.filter(value =>
    value.label.toLowerCase().includes(searchValue.toLowerCase())
  );

  const selectedCount = selectedValues.size;
  const totalCount = filterValues.length;

  return (
    <div
      style={{
        position: "relative",
        width: "600px",
        height: "428px",
        backgroundColor: token("elevation.surface"),
        borderRadius: "4px",
        boxShadow: token("elevation.shadow.overlay"),
        overflow: "hidden",
      }}
    >
      {/* Main content - absolute positioned to take 380px */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "380px",
          display: "flex",
        }}
      >
        {/* Left panel */}
        <div
          style={{
            position: "relative",
            width: "240px",
            height: "100%",
            borderRight: `1px solid ${token("color.border")}`,
          }}
        >
          {/* Fields scrollable area */}
          <div
            style={{
              position: "absolute",
              top: "20px",
              left: "20px",
              right: "20px",
              bottom: "60px",
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            {filterFields.map((field) => (
              <div
                key={field.id}
                onClick={() => setSelectedField(field.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "6px 8px",
                  minHeight: "32px",
                  borderRadius: "4px",
                  backgroundColor:
                    selectedField === field.id
                      ? token("color.background.selected")
                      : "transparent",
                  cursor: "pointer",
                  position: "relative",
                  gap: "8px",
                  marginBottom: "2px",
                }}
              >
                {selectedField === field.id && (
                  <div
                    style={{
                      position: "absolute",
                      left: "-20px",
                      top: "10px",
                      bottom: "10px",
                      width: "2px",
                      backgroundColor: token("color.border.selected"),
                    }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 500,
                      color:
                        selectedField === field.id
                          ? token("color.text.selected")
                          : token("color.text.subtle"),
                    }}
                  >
                    {field.label}
                  </span>
                </div>
                {field.count && field.count > 0 && (
                  <Badge appearance="added">{field.count}</Badge>
                )}
              </div>
            ))}
          </div>

          {/* Clear all button */}
          <div
            style={{
              position: "absolute",
              bottom: "12px",
              left: "20px",
              right: "20px",
              height: "40px",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Button appearance="subtle" onClick={handleClearAll}>
              Clear all
            </Button>
          </div>
        </div>

        {/* Right panel */}
        <div
          style={{
            position: "relative",
            flex: 1,
            height: "100%",
          }}
        >
          {/* Search field */}
          <div
            style={{
              position: "absolute",
              top: "20px",
              left: "20px",
              right: "20px",
              height: "32px",
            }}
          >
            <Textfield
              placeholder="Search values"
              value={searchValue}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchValue(e.target.value)}
              isCompact
              elemBeforeInput={
                <div style={{ paddingLeft: "4px" }}>
                  <SearchIcon label="" size="small" />
                </div>
              }
            />
          </div>

          {/* Values scrollable area */}
          <div
            style={{
              position: "absolute",
              top: "64px",
              left: "20px",
              right: "20px",
              bottom: "60px",
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            {filteredValues.map((value) => (
              <div
                key={value.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "6px 16px",
                  minHeight: "28px",
                  gap: "8px",
                }}
              >
                <Checkbox
                  isChecked={selectedValues.has(value.id)}
                  onChange={() => handleValueToggle(value.id)}
                  label=""
                />
                {value.avatar && (
                  <Avatar
                    src={value.avatar}
                    size="xsmall"
                    name={value.label}
                  />
                )}
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color: token("color.text"),
                  }}
                >
                  {value.label}
                </span>
              </div>
            ))}
          </div>

          {/* Bottom section */}
          <div
            style={{
              position: "absolute",
              bottom: "12px",
              left: "20px",
              right: "20px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Button appearance="subtle" onClick={handleClearAll}>
              Clear all
            </Button>
            <span
              style={{
                fontSize: "14px",
                color: token("color.text.subtlest"),
              }}
            >
              {selectedCount} of {totalCount}
            </span>
          </div>
        </div>
      </div>

      {/* Footer - absolute positioned at bottom */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "48px",
          backgroundColor: token("elevation.surface.sunken"),
          borderTop: `1px solid ${token("color.border")}`,
          borderBottomLeftRadius: "4px",
          borderBottomRightRadius: "4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
        }}
      >
        <Button appearance="subtle">
          Give feedback
        </Button>
        <span
          style={{
            fontSize: "14px",
            color: token("color.text.subtlest"),
          }}
        >
          Press{" "}
          <kbd
            style={{
              backgroundColor: token("color.background.neutral"),
              border: `1px solid ${token("color.border")}`,
              borderRadius: "3px",
              padding: "2px 6px",
              fontSize: "12px",
              fontFamily: "monospace",
              boxShadow: "0 1px 0 rgba(9, 30, 66, 0.08)",
            }}
          >
            Shift
          </kbd>
          {" + "}
          <kbd
            style={{
              backgroundColor: token("color.background.neutral"),
              border: `1px solid ${token("color.border")}`,
              borderRadius: "3px",
              padding: "2px 6px",
              fontSize: "12px",
              fontFamily: "monospace",
              boxShadow: "0 1px 0 rgba(9, 30, 66, 0.08)",
            }}
          >
            F
          </kbd>
          {" "}to open and close
        </span>
      </div>
    </div>
  );
}