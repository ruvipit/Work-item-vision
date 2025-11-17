import { useState, useMemo } from "react";
import { token } from "@atlaskit/tokens";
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

export function CalendarView({ 
  onIssueClick, 
  workItems = [], 
  filters, 
  onFiltersChange 
}: { 
  onIssueClick?: (issue: Issue) => void; 
  workItems?: WorkItem[];
  filters?: FilterState;
  onFiltersChange?: (filters: FilterState) => void;
}) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState("Month");
  const [showWeekends, setShowWeekends] = useState(true);
  const [hideDoneItems, setHideDoneItems] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const daysOfWeek = showWeekends 
    ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    : ["Mon", "Tue", "Wed", "Thu", "Fri"];
  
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
    
    // Apply hideDoneItems filter
    if (hideDoneItems) {
      filtered = filtered.filter(item => item.status !== 'done');
    }
    
    return filtered;
  }, [workItems, filters, searchValue, hideDoneItems]);
  
  // Get today's date without time for comparison
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const generateCalendarDates = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const firstDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const startDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    const daysPerWeek = showWeekends ? 7 : 5;

    const weeks: number[][] = [];
    let currentWeek: number[] = [];

    const prevMonthLastDay = new Date(year, month, 0).getDate();

    if (showWeekends) {
      for (let i = startDay - 1; i >= 0; i--) {
        currentWeek.push(prevMonthLastDay - i);
      }
    } else {
      const adjustedStart = startDay > 4 ? 0 : startDay;
      for (let i = adjustedStart - 1; i >= 0; i--) {
        currentWeek.push(prevMonthLastDay - i);
      }
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const currentDayOfWeek = new Date(year, month, day).getDay();
      const isWeekend = currentDayOfWeek === 0 || currentDayOfWeek === 6;

      if (!showWeekends && isWeekend) {
        continue;
      }

      currentWeek.push(day);

      if (currentWeek.length === daysPerWeek) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      let nextMonthDay = 1;
      while (currentWeek.length < daysPerWeek) {
        if (!showWeekends) {
          const testDate = new Date(year, month + 1, nextMonthDay);
          const dayOfWeek = testDate.getDay();
          if (dayOfWeek === 0 || dayOfWeek === 6) {
            nextMonthDay++;
            continue;
          }
        }
        currentWeek.push(nextMonthDay++);
      }
      weeks.push(currentWeek);
    }

    return weeks;
  };

  // Group work items by due date
  const getWorkItemsByDate = (dateString: string): WorkItem[] => {
    return filteredWorkItems.filter(item => {
      if (!item.dueDate) return false;
      const dueDate = new Date(item.dueDate);
      const dueDateStr = `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, '0')}-${String(dueDate.getDate()).padStart(2, '0')}`;
      return dueDateStr === dateString;
    });
  };
  
  // Check if a work item is overdue
  const isOverdue = (item: WorkItem): boolean => {
    if (!item.dueDate || item.status === 'done') return false;
    const dueDate = new Date(item.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  const calendarDates = generateCalendarDates(currentDate);
  const isCurrentMonth = today.getMonth() === currentDate.getMonth() && 
                         today.getFullYear() === currentDate.getFullYear();
  const todayDate = isCurrentMonth ? today.getDate() : -1;

  const renderCalendarContent = () => {
    if (viewMode === "Day") {
      return (
        <div style={{ 
          paddingTop: token("space.200"),
          paddingLeft: token("space.300"),
          paddingRight: token("space.300"),
          paddingBottom: token("space.300"),
          flex: 1,
          overflow: "auto",
        }}>
          <div style={{
            border: `1px solid ${token("color.border")}`,
            borderRadius: "8px",
            overflow: "hidden",
          }}>
            <div style={{
              padding: token("space.200"),
              borderBottom: `1px solid ${token("color.border")}`,
              backgroundColor: token("elevation.surface"),
              fontWeight: 500,
              fontSize: "16px",
            }}>
              {currentDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <div style={{
              display: "grid",
              gridTemplateColumns: "80px 1fr",
            }}>
              {Array.from({ length: 24 }, (_, hour) => (
                <div key={hour} style={{ display: "contents" }}>
                  <div style={{
                    padding: token("space.100"),
                    borderBottom: hour < 23 ? `1px solid ${token("color.border")}` : "none",
                    borderRight: `1px solid ${token("color.border")}`,
                    backgroundColor: token("elevation.surface"),
                    fontSize: "12px",
                    color: token("color.text.subtle"),
                    textAlign: "right",
                  }}>
                    {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                  </div>
                  <div style={{
                    minHeight: "60px",
                    borderBottom: hour < 23 ? `1px solid ${token("color.border")}` : "none",
                    backgroundColor: token("elevation.surface"),
                  }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (viewMode === "Week") {
      const startOfWeek = new Date(currentDate);
      const day = startOfWeek.getDay();
      const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
      startOfWeek.setDate(diff);

      const allWeekDays = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        return date;
      });

      const weekDays = showWeekends 
        ? allWeekDays 
        : allWeekDays.filter(date => {
            const dayOfWeek = date.getDay();
            return dayOfWeek !== 0 && dayOfWeek !== 6;
          });

      const today = new Date();
      const numColumns = showWeekends ? 7 : 5;

      return (
        <div style={{ 
          paddingTop: token("space.200"),
          paddingLeft: token("space.300"),
          paddingRight: token("space.300"),
          paddingBottom: token("space.300"),
          flex: 1,
          overflow: "auto",
        }}>
          <div style={{
            border: `1px solid ${token("color.border")}`,
            borderRadius: "8px",
            overflow: "hidden",
          }}>
            <div style={{
              display: "grid",
              gridTemplateColumns: `80px repeat(${numColumns}, 1fr)`,
            }}>
              <div style={{
                padding: token("space.100"),
                borderBottom: `1px solid ${token("color.border")}`,
                borderRight: `1px solid ${token("color.border")}`,
                backgroundColor: token("elevation.surface"),
              }} />
              {weekDays.map((date, index) => {
                const isToday = date.getDate() === today.getDate() && 
                               date.getMonth() === today.getMonth() && 
                               date.getFullYear() === today.getFullYear();
                const dayOfWeek = date.getDay();
                const dayLabel = daysOfWeek[dayOfWeek === 0 ? 6 : dayOfWeek - 1];
                return (
                  <div
                    key={index}
                    style={{
                      padding: token("space.100"),
                      borderBottom: `1px solid ${token("color.border")}`,
                      borderRight: index < weekDays.length - 1 ? `1px solid ${token("color.border")}` : "none",
                      backgroundColor: token("elevation.surface"),
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "12px", color: token("color.text.subtle") }}>
                      {dayLabel}
                    </div>
                    <div style={{
                      display: "inline-block",
                      marginTop: token("space.050"),
                      padding: `${token("space.050")} ${token("space.100")}`,
                      borderRadius: "3px",
                      backgroundColor: isToday ? token("color.background.selected.bold") : "transparent",
                      color: isToday ? token("color.text.inverse") : token("color.text"),
                      fontSize: "14px",
                      fontWeight: isToday ? 600 : 500,
                    }}>
                      {date.getDate()}
                    </div>
                  </div>
                );
              })}
              {Array.from({ length: 24 }, (_, hour) => (
                <div key={hour} style={{ display: "contents" }}>
                  <div style={{
                    padding: token("space.100"),
                    borderBottom: hour < 23 ? `1px solid ${token("color.border")}` : "none",
                    borderRight: `1px solid ${token("color.border")}`,
                    backgroundColor: token("elevation.surface"),
                    fontSize: "12px",
                    color: token("color.text.subtle"),
                    textAlign: "right",
                  }}>
                    {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                  </div>
                  {weekDays.map((_, dayIndex) => (
                    <div
                      key={dayIndex}
                      style={{
                        minHeight: "60px",
                        borderBottom: hour < 23 ? `1px solid ${token("color.border")}` : "none",
                        borderRight: dayIndex < weekDays.length - 1 ? `1px solid ${token("color.border")}` : "none",
                        backgroundColor: token("elevation.surface"),
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    const gridColumns = showWeekends ? 7 : 5;
    const numberOfWeeks = calendarDates.length;

    return (
      <div style={{ 
        paddingTop: token("space.200"),
        paddingLeft: token("space.300"),
        paddingRight: token("space.300"),
        paddingBottom: token("space.300"),
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "auto",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: `repeat(${gridColumns}, 1fr)`,
          gridTemplateRows: `auto repeat(${numberOfWeeks}, 1fr)`,
          border: `1px solid ${token("color.border")}`,
          borderRadius: "8px",
          overflow: "hidden",
          flex: 1,
        }}>
          {daysOfWeek.map((day, index) => (
            <div
              key={day}
              style={{
                padding: token("space.100"),
                borderRight: index < daysOfWeek.length - 1 ? `1px solid ${token("color.border")}` : "none",
                borderBottom: `1px solid ${token("color.border")}`,
                backgroundColor: token("elevation.surface"),
                fontWeight: 500,
                fontSize: "12px",
                color: token("color.text.subtle"),
                textAlign: "center",
              }}
            >
              {day}
            </div>
          ))}
          {calendarDates.map((week, weekIndex) =>
            week.map((date, dayIndex) => {
              const isToday = date === todayDate;
              const year = currentDate.getFullYear();
              const month = currentDate.getMonth();
              const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
              const dayWorkItems = getWorkItemsByDate(dateString);
              
              return (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  style={{
                    padding: token("space.100"),
                    borderRight: dayIndex < week.length - 1 ? `1px solid ${token("color.border")}` : "none",
                    borderBottom: weekIndex < calendarDates.length - 1 ? `1px solid ${token("color.border")}` : "none",
                    backgroundColor: token("elevation.surface"),
                    position: "relative",
                    overflow: "auto",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div
                    style={{
                      display: "inline-block",
                      padding: `${token("space.050")} ${token("space.100")}`,
                      borderRadius: "3px",
                      backgroundColor: isToday ? token("color.background.selected.bold") : "transparent",
                      color: isToday ? token("color.text.inverse") : token("color.text"),
                      fontSize: "14px",
                      fontWeight: isToday ? 600 : 400,
                      marginBottom: token("space.100"),
                    }}
                  >
                    {date}
                  </div>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: token("space.050") }}>
                    {dayWorkItems.map((item, index) => {
                      const overdue = isOverdue(item);
                      return (
                        <div
                          key={item.key}
                          onClick={() => onIssueClick?.({ 
                            id: item.id,
                            key: item.key,
                            title: item.title,
                            type: item.type,
                            status: item.status,
                            priority: item.priority,
                            assignee: item.assignee?.name || "",
                            reporter: item.reporter?.name || "",
                            labels: item.labels,
                            description: item.description,
                            created: item.createdAt,
                            updated: item.updatedAt
                          } as Issue)}
                          style={{
                            padding: `${token("space.050")} ${token("space.075")}`,
                            borderRadius: "3px",
                            backgroundColor: overdue 
                              ? token("color.background.danger") 
                              : token("color.background.neutral"),
                            color: overdue 
                              ? token("color.text.danger") 
                              : token("color.text"),
                            fontSize: "12px",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            border: `1px solid ${overdue ? token("color.border.danger") : token("color.border")}`,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = "0.8";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = "1";
                          }}
                        >
                          <span style={{ fontWeight: 500 }}>{item.key}</span> {item.title}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", backgroundColor: token("elevation.surface") }}>
      <ViewControlBar
        searchPlaceholder="Search work"
        onSearchChange={setSearchValue}
        onFiltersChange={onFiltersChange}
        currentFilters={filters}
        showCalendarControls={true}
        currentDate={currentDate}
        onMonthChange={setCurrentDate}
        calendarViewMode={viewMode}
        onCalendarViewModeChange={setViewMode}
        showViewSettings={true}
        onViewSettingsClick={() => {}}
      />
      {renderCalendarContent()}
    </div>
  );
}
