import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Button, { IconButton } from "@atlaskit/button/new";
import CheckboxCheckedIcon from "@atlaskit/icon/core/checkbox-checked";
import ChevronLeftIcon from "@atlaskit/icon/core/chevron-left";
import ChevronRightIcon from "@atlaskit/icon/core/chevron-right";
import AddIcon from "@atlaskit/icon/core/add";
import { token } from "@atlaskit/tokens";
import { ViewControlBar } from "../view-control-bar";
import { ViewSettingsPanel } from "../view-settings-panel";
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

export function TimelineView({ 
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
  const [searchValue, setSearchValue] = useState("");
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  const [timelineView, setTimelineView] = useState<'days' | 'weeks' | 'months' | 'quarters'>('months');
  const [isViewSettingsOpen, setIsViewSettingsOpen] = useState(false);
  const [groupBy, setGroupBy] = useState("Status");
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const isSyncingScroll = useRef(false);
  
  // Get current date and calculate timeline range
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const currentQuarter = Math.floor(currentMonth / 3);
  
  // Calculate timeline periods based on view mode
  const getTimelinePeriods = () => {
    const periods = [];
    let periodNames = [];
    let timelineStart: Date;
    let timelineEnd: Date;
    let periodWidth = 200;
    let currentPeriodIndex = 0;
    
    if (timelineView === 'weeks') {
      // Show 12 weeks: 6 weeks before and 6 weeks after
      const currentWeek = new Date(today);
      currentWeek.setDate(today.getDate() - today.getDay()); // Start of current week
      
      for (let i = -6; i <= 6; i++) {
        const weekStart = new Date(currentWeek);
        weekStart.setDate(currentWeek.getDate() + (i * 7));
        periods.push(weekStart);
        periodNames.push(`Week of ${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
      }
      
      timelineStart = periods[0];
      timelineEnd = new Date(periods[periods.length - 1]);
      timelineEnd.setDate(timelineEnd.getDate() + 6); // End of last week
      periodWidth = 150;
      currentPeriodIndex = 6;
      
    } else if (timelineView === 'quarters') {
      // Show 8 quarters: 4 quarters before and 4 quarters after
      for (let i = -4; i <= 4; i++) {
        const quarterYear = currentYear + Math.floor((currentQuarter + i) / 4);
        const quarterNum = ((currentQuarter + i) % 4 + 4) % 4;
        const quarterStart = new Date(quarterYear, quarterNum * 3, 1);
        periods.push(quarterStart);
        periodNames.push(`Q${quarterNum + 1} ${quarterYear}`);
      }
      
      timelineStart = periods[0];
      timelineEnd = new Date(periods[periods.length - 1].getFullYear(), 
                             periods[periods.length - 1].getMonth() + 3, 0);
      periodWidth = 250;
      currentPeriodIndex = 4;
      
    } else {
      // Default to months: 12 months total (6 before, 6 after)
      for (let i = -6; i <= 6; i++) {
        periods.push(new Date(currentYear, currentMonth + i, 1));
        periodNames.push(new Date(currentYear, currentMonth + i, 1)
          .toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
      }
      
      timelineStart = periods[0];
      timelineEnd = new Date(currentYear, currentMonth + 7, 0);
      periodWidth = 180;
      currentPeriodIndex = 6;
    }
    
    const timelineDuration = timelineEnd.getTime() - timelineStart.getTime();
    const timelineWidth = Math.max(periods.length * periodWidth, 2000);
    
    return {
      periods,
      periodNames,
      timelineStart,
      timelineEnd,
      timelineDuration,
      timelineWidth,
      periodWidth,
      currentPeriodIndex
    };
  };
  
  const {
    periods,
    periodNames,
    timelineStart,
    timelineEnd,
    timelineDuration,
    timelineWidth,
    periodWidth,
    currentPeriodIndex
  } = getTimelinePeriods();
  
  // Helper function to calculate position and width for a work item
  const calculateTimelineBar = (startDateStr: string | undefined, dueDateStr: string | undefined) => {
    if (!startDateStr && !dueDateStr) return null;
    
    // Parse dates
    const startDate = startDateStr ? new Date(startDateStr) : null;
    const endDate = dueDateStr ? new Date(dueDateStr) : null;
    
    // If only one date is available, create a 7-day bar
    const barStart = startDate || (endDate ? new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000) : null);
    const barEnd = endDate || (startDate ? new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000) : null);
    
    if (!barStart || !barEnd) return null;
    
    // Calculate position as percentage
    const startOffset = Math.max(0, barStart.getTime() - timelineStart.getTime());
    const endOffset = Math.min(timelineDuration, barEnd.getTime() - timelineStart.getTime());
    
    const left = (startOffset / timelineDuration) * 100;
    const width = ((endOffset - startOffset) / timelineDuration) * 100;
    
    // Don't show bars that are completely outside the timeline
    if (left > 100 || (left + width) < 0) return null;
    
    return {
      left: `${Math.max(0, left)}%`,
      width: `${Math.min(100 - Math.max(0, left), width)}%`
    };
  };
  
  // Helper function to get status color
  const getStatusColor = (status: string): string => {
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, '-');
    
    if (normalizedStatus === 'done') {
      return token("color.background.success"); // Green
    } else if (normalizedStatus === 'in-progress' || normalizedStatus === 'in-review') {
      return token("color.background.information"); // Blue
    } else if (normalizedStatus === 'blocked') {
      return token("color.background.danger"); // Red
    } else if (normalizedStatus === 'to-do' || normalizedStatus === 'todo') {
      return token("color.background.neutral"); // Gray
    }
    
    return token("color.background.neutral");
  };
  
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

  // Convert filtered WorkItems to Issues format with timeline data
  const issues: Issue[] = filteredWorkItems.map((item: WorkItem) => ({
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
    comments: [],
    // Store raw dates for timeline calculations
    createdAt: item.createdAt,
    dueDateRaw: item.dueDate
  }));

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
  };
  
  // Sync vertical scrolling from left panel to right panel
  const handleLeftScroll = useCallback(() => {
    if (!isSyncingScroll.current && leftPanelRef.current && rightPanelRef.current) {
      isSyncingScroll.current = true;
      rightPanelRef.current.scrollTop = leftPanelRef.current.scrollTop;
      isSyncingScroll.current = false;
    }
  }, []);
  
  // Sync vertical scrolling from right panel to left panel, and horizontal scroll with header
  const handleRightScroll = useCallback(() => {
    if (rightPanelRef.current) {
      // Sync vertical scroll with left panel
      if (!isSyncingScroll.current && leftPanelRef.current) {
        isSyncingScroll.current = true;
        leftPanelRef.current.scrollTop = rightPanelRef.current.scrollTop;
        isSyncingScroll.current = false;
      }
      
      // Sync horizontal scroll with header
      const header = document.getElementById('timeline-header');
      if (header) {
        header.style.marginLeft = `-${rightPanelRef.current.scrollLeft}px`;
      }
    }
  }, []);
  
  // Scroll to show one unit back from today when the timeline loads or view changes
  useEffect(() => {
    const scrollToInitialPosition = () => {
      const todayOffset = ((today.getTime() - timelineStart.getTime()) / timelineDuration) * 100;
      const timelineContainer = rightPanelRef.current;
      if (timelineContainer && todayOffset >= 0 && todayOffset <= 100) {
        // Calculate scroll position based on timeline width
        const todayPosition = (timelineWidth * todayOffset) / 100;
        
        // Calculate how much to show before today (one period width)
        const scrollOffset = periodWidth;
        
        // Position the view to show one unit back from today
        setTimeout(() => {
          timelineContainer.scrollTo({ 
            left: todayPosition - scrollOffset, 
            top: 0
          });
        }, 100); // Small delay to ensure the DOM is ready
      }
    };
    
    scrollToInitialPosition();
  }, [timelineView, timelineStart, timelineEnd, timelineDuration, timelineWidth, periodWidth]);


  return (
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
      <div style={{ 
        display: "flex", 
        height: "100%", 
        overflow: "hidden",
        marginTop: token("space.200"),
        marginLeft: token("space.300"),
        marginRight: token("space.300"),
        marginBottom: token("space.300"),
        border: `1px solid ${token("color.border")}`,
        borderRadius: "8px",
      }}>
        <div style={{
          width: "350px",
          borderRight: `1px solid ${token("color.border")}`,
          display: "flex",
          flexDirection: "column",
        }}>
          <div style={{
            padding: token("space.200"),
            borderBottom: `1px solid ${token("color.border")}`,
            fontWeight: 600,
            fontSize: "14px",
          }}>
            Work
          </div>
          <div 
            style={{ 
              flex: 1, 
              overflowY: "hidden",
              overflowX: "hidden",
              position: "relative"
            }}
          >
            <div 
              ref={leftPanelRef}
              style={{
                height: "100%",
                overflowY: "scroll",
                overflowX: "hidden",
                marginRight: "-20px",
                paddingRight: "20px",
              }}
              onScroll={handleLeftScroll}
            >
              {issues.map((issue, index) => (
                <div
                  key={issue.id}
                  style={{
                    height: "40px",
                    padding: `0 ${token("space.150")}`,
                    borderBottom: `1px solid ${token("color.border")}`,
                    display: "flex",
                    alignItems: "center",
                    gap: token("space.100"),
                    fontSize: "14px",
                    cursor: "pointer",
                    boxSizing: "border-box",
                  }}
                  onClick={() => onIssueClick?.(issue)}
                >
                  <CheckboxCheckedIcon label="" size="small" color={token("color.icon.information")} />
                  <span style={{ 
                    color: token("color.link"), 
                    fontWeight: 500,
                    minWidth: "50px",
                    display: "inline-block"
                  }}>{issue.key}</span>
                  <span style={{ 
                    color: token("color.text"), 
                    flex: 1, 
                    overflow: "hidden", 
                    textOverflow: "ellipsis", 
                    whiteSpace: "nowrap" 
                  }}>{issue.title}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{
            padding: token("space.200"),
            borderTop: `1px solid ${token("color.border")}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}>
            <button style={{
              border: "none",
              background: "none",
              color: token("color.text"),
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: token("space.050"),
              fontSize: "14px",
              padding: 0,
            }}>
              <AddIcon label="" size="small" />
              Create
            </button>
            <span style={{ fontSize: "12px", color: token("color.text.subtle") }}>
              {issues.length} of {issues.length}
            </span>
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}>
          <div style={{
            overflowX: "hidden",
            borderBottom: `1px solid ${token("color.border")}`,
            backgroundColor: token("elevation.surface"),
            position: "relative",
          }}>
            <div 
              id="timeline-header"
              style={{
                display: "flex",
                minWidth: `${timelineWidth}px`,
                marginLeft: 0,
              }}
            >
              {periodNames.map((period, index) => {
                return (
                  <div
                    key={period}
                    style={{
                      width: `${100 / periods.length}%`,
                      minWidth: `${periodWidth}px`,
                      padding: token("space.200"),
                      textAlign: "center",
                      fontSize: "14px",
                      fontWeight: 500,
                      backgroundColor: index === currentPeriodIndex ? token("elevation.surface.sunken") : token("elevation.surface"),
                      borderRight: index < periodNames.length - 1 ? `1px solid ${token("color.border")}` : 'none',
                    }}
                  >
                    {timelineView === 'months' ? period.split(' ')[0] : period}
                  </div>
                );
              })}
            </div>
          </div>
          
          <div 
            ref={rightPanelRef}
            className="timeline-scroll-container" 
            style={{ 
              flex: 1,
              overflowX: "auto",
              overflowY: "auto",
              position: "relative",
            }}
            onScroll={handleRightScroll}
          >
            <div style={{ 
              minWidth: `${timelineWidth}px`,
              minHeight: `${issues.length * 40 + 53}px`,
              position: "relative",
            }}>
                <div style={{ 
                  position: "absolute", 
                  top: 0, 
                  left: 0, 
                  right: 0, 
                  height: `${issues.length * 40 + 53}px`,
                  display: "flex",
                  pointerEvents: "none",
                  minWidth: `${timelineWidth}px`,
                }}>
                  {periods.map((_, index) => {
                    return (
                      <div
                        key={index}
                        style={{
                          width: `${100 / periods.length}%`,
                          minWidth: `${periodWidth}px`,
                          backgroundColor: index === currentPeriodIndex ? token("elevation.surface.sunken") : token("elevation.surface"),
                          borderRight: index < periods.length - 1 ? `1px solid ${token("color.border")}` : 'none',
                        }}
                      />
                    );
                  })}
                </div>
                
                {(() => {
                  const todayOffset = ((today.getTime() - timelineStart.getTime()) / timelineDuration) * 100;
                  return todayOffset >= 0 && todayOffset <= 100 ? (
                    <div style={{
                      position: "absolute",
                      left: `${todayOffset}%`,
                      top: 0,
                      height: `${issues.length * 40 + 53}px`,
                      width: "2px",
                      backgroundColor: token("color.border.danger"),
                      zIndex: 1,
                      pointerEvents: "none",
                    }} />
                  ) : null;
                })()}
                
                <div style={{ 
                  position: "relative",
                  minHeight: `${issues.length * 40 + 53}px`,
                  minWidth: `${timelineWidth}px`,
                }}>
                  {issues.map((_, index) => (
                    <div
                      key={`gridline-${index}`}
                      style={{
                        position: "absolute",
                        top: `${index * 40}px`,
                        left: 0,
                        right: 0,
                        height: "40px",
                        borderBottom: `1px solid ${token("color.border")}`,
                        pointerEvents: "none",
                      }}
                    />
                  ))}
                  
                  <div
                    style={{
                      position: "absolute",
                      top: `${issues.length * 40}px`,
                      left: 0,
                      right: 0,
                      height: "53px",
                      borderTop: `1px solid ${token("color.border")}`,
                      backgroundColor: token("elevation.surface"),
                      pointerEvents: "none",
                    }}
                  />
                  
                  {issues.map((issue, index) => {
                    const timelineBar = calculateTimelineBar(issue.createdAt, issue.dueDateRaw);
                    if (!timelineBar) return null;
                    
                    return (
                      <div
                        key={issue.id}
                        style={{
                          position: "absolute",
                          top: `${index * 40 + 6}px`,
                          left: timelineBar.left,
                          width: timelineBar.width,
                          height: "28px",
                          backgroundColor: getStatusColor(issue.status),
                          borderRadius: "4px",
                          cursor: "pointer",
                          transition: "opacity 0.2s",
                        }}
                        onClick={() => onIssueClick?.(issue)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.opacity = "0.8";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = "1";
                        }}
                        title={`${issue.key}: ${issue.title}\nStart: ${issue.startDate}\nDue: ${issue.dueDate}`}
                      />
                    );
                  })}
                </div>
            </div>
          </div>
          <div style={{
            position: "absolute",
            bottom: token("space.200"),
            right: token("space.200"),
            display: "flex",
            alignItems: "center",
            gap: token("space.100"),
            backgroundColor: token("elevation.surface"),
            padding: token("space.100"),
            borderRadius: "3px",
            border: `1px solid ${token("color.border")}`,
          }}>
            {!isMenuCollapsed && (
              <>
                <Button 
                  appearance="subtle" 
                  spacing="compact"
                  onClick={() => {
                    const todayOffset = ((today.getTime() - timelineStart.getTime()) / timelineDuration) * 100;
                    const timelineContainer = rightPanelRef.current;
                    if (timelineContainer) {
                      const scrollPosition = (timelineWidth * todayOffset) / 100;
                      timelineContainer.scrollTo({ 
                        left: scrollPosition - timelineContainer.clientWidth / 2, 
                        behavior: 'smooth' 
                      });
                    }
                  }}
                >
                  Today
                </Button>
                <Button 
                  appearance={timelineView === 'weeks' ? "primary" : "subtle"}
                  onClick={() => setTimelineView('weeks')}
                >
                  Weeks
                </Button>
                <Button 
                  appearance={timelineView === 'months' ? "primary" : "subtle"}
                  onClick={() => setTimelineView('months')}
                >
                  Months
                </Button>
                <Button 
                  appearance={timelineView === 'quarters' ? "primary" : "subtle"}
                  onClick={() => setTimelineView('quarters')}
                >
                  Quarters
                </Button>
              </>
            )}
            <IconButton
              icon={isMenuCollapsed ? ChevronLeftIcon : ChevronRightIcon}
              label={isMenuCollapsed ? "Expand" : "Collapse"}
              appearance="subtle"
              onClick={() => setIsMenuCollapsed(!isMenuCollapsed)}
            />
          </div>
        </div>
      </div>
      </div>
      <ViewSettingsPanel 
        isOpen={isViewSettingsOpen} 
        onClose={() => setIsViewSettingsOpen(false)} 
      />
    </div>
  );
}
