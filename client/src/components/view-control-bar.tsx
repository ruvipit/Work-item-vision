import { useState, useRef, useEffect } from "react";
import Button, { IconButton } from "@atlaskit/button/new";
import DropdownMenu, {
  DropdownItem,
  DropdownItemGroup,
} from "@atlaskit/dropdown-menu";
import ChevronDownIcon from "@atlaskit/icon/core/chevron-down";
import ChevronLeftIcon from "@atlaskit/icon/core/chevron-left";
import ChevronRightIcon from "@atlaskit/icon/core/chevron-right";
import SearchIcon from "@atlaskit/icon/core/search";
import CustomizeIcon from "@atlaskit/icon/core/customize";
import ShowMoreHorizontalIcon from "@atlaskit/icon/core/show-more-horizontal";
import GridIcon from "@atlaskit/icon/core/grid";
import ListBulletedIcon from "@atlaskit/icon/core/list-bulleted";
import Textfield from "@atlaskit/textfield";
import { token } from "@atlaskit/tokens";
import { FilterPopover } from "./filter-popover";
import type { FilterState } from "./filter-flyout";
import { AvatarStack } from "./avatar-stack";

interface ViewControlBarProps {
  // Core props (always present)
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  onFiltersChange?: (filters: FilterState) => void;
  currentFilters?: FilterState;
  
  // Feature toggles
  showGroup?: boolean;
  showSort?: boolean;
  showAvatarStack?: boolean;
  showViewSettings?: boolean;
  showMoreActions?: boolean;
  showViewSwitcher?: boolean; // For grid/list icons
  
  // Group feature
  groupByLabel?: string;
  onGroupByChange?: (value: string) => void;
  groupOptions?: Array<{ label: string; value: string }>;
  
  // Sort feature
  sortByLabel?: string;
  onSortChange?: (value: string) => void;
  sortOptions?: Array<{ label: string; value: string }>;
  
  // View settings
  onViewSettingsClick?: () => void;
  isViewSettingsOpen?: boolean;
  
  // View switcher
  currentView?: "grid" | "list";
  onViewChange?: (view: "grid" | "list") => void;
  
  // Calendar specific controls
  showCalendarControls?: boolean;
  currentDate?: Date;
  onMonthChange?: (date: Date) => void;
  calendarViewMode?: string;
  onCalendarViewModeChange?: (mode: string) => void;
  
  // More actions
  onMoreActionsClick?: () => void;
}

export function ViewControlBar({
  searchPlaceholder = "Search work",
  onSearchChange,
  onFiltersChange,
  currentFilters,
  
  showGroup = false,
  showSort = false,
  showAvatarStack = true,
  showViewSettings = false,
  showMoreActions = false,
  showViewSwitcher = false,
  
  groupByLabel = "Status",
  onGroupByChange,
  groupOptions = [
    { label: "Status", value: "Status" },
    { label: "Assignee", value: "Assignee" },
    { label: "Priority", value: "Priority" },
    { label: "None", value: "None" },
  ],
  
  sortByLabel = "Created",
  onSortChange,
  sortOptions = [
    { label: "Created", value: "created" },
    { label: "Updated", value: "updated" },
    { label: "Priority", value: "priority" },
    { label: "Key", value: "key" },
  ],
  
  onViewSettingsClick,
  isViewSettingsOpen = false,
  
  currentView = "grid",
  onViewChange,
  
  showCalendarControls = false,
  currentDate = new Date(),
  onMonthChange,
  calendarViewMode = "Month",
  onCalendarViewModeChange,
  
  onMoreActionsClick,
}: ViewControlBarProps) {
  const [searchValue, setSearchValue] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [responsiveMode, setResponsiveMode] = useState<'compact' | 'normal' | 'expanded'>('expanded');
  
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Responsive breakpoints
  const BREAKPOINTS = {
    compact: 600,  // Below this width, use most compact mode
    normal: 900,   // Below this width, use normal mode
    // Above normal width, use expanded mode
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        if (width < BREAKPOINTS.compact) {
          setResponsiveMode('compact');
          // Close search when entering compact mode
          setIsSearchExpanded(false);
        } else if (width < BREAKPOINTS.normal) {
          setResponsiveMode('normal');
        } else {
          setResponsiveMode('expanded');
        }
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Close search on outside click in compact mode
  useEffect(() => {
    if (responsiveMode === 'compact' && isSearchExpanded) {
      const handleClickOutside = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target.closest('[data-search-field]') && !target.closest('[data-search-button]')) {
          setIsSearchExpanded(false);
        }
      };

      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [responsiveMode, isSearchExpanded]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    onSearchChange?.(value);
  };

  const handleSearchButtonClick = () => {
    setIsSearchExpanded(!isSearchExpanded);
  };

  const handlePreviousMonth = () => {
    if (!currentDate) return;
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    onMonthChange?.(newDate);
  };

  const handleNextMonth = () => {
    if (!currentDate) return;
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    onMonthChange?.(newDate);
  };

  const handleToday = () => {
    onMonthChange?.(new Date());
  };

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const currentMonth = currentDate ? `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}` : "";

  return (
    <div
      ref={containerRef}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: `${token("space.200")} ${token("space.300")}`,
        backgroundColor: token("elevation.surface"),
        minHeight: "48px",
        boxSizing: "border-box",
      }}
    >
      {/* Left side controls */}
      <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
        {/* Search field - responsive behavior */}
        {responsiveMode === 'compact' ? (
          isSearchExpanded ? (
            <div style={{ width: "180px" }} data-search-field>
              <Textfield
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={handleSearchChange}
                isCompact
                elemBeforeInput={
                  <div style={{ paddingLeft: token("space.100") }}>
                    <SearchIcon label="" size="small" />
                  </div>
                }
                autoFocus
              />
            </div>
          ) : (
            <div data-search-button>
              <IconButton
                icon={SearchIcon}
                label="Search"
                onClick={handleSearchButtonClick}
              />
            </div>
          )
        ) : (
          <div style={{ width: "180px" }}>
            <Textfield
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={handleSearchChange}
              isCompact
              elemBeforeInput={
                <div style={{ paddingLeft: token("space.100") }}>
                  <SearchIcon label="" size="small" />
                </div>
              }
            />
          </div>
        )}

        {/* Avatar stack - hide in compact mode */}
        {showAvatarStack && responsiveMode !== 'compact' && <AvatarStack />}

        {/* Filter button - always present */}
        <Button
          ref={filterButtonRef}
          appearance="default"
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          isSelected={isFilterOpen}
        >
          Filter
        </Button>
        <FilterPopover 
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          triggerRef={filterButtonRef}
          onFiltersChange={onFiltersChange}
          currentFilters={currentFilters}
        />

        {/* Group button - configurable */}
        {showGroup && (
          <DropdownMenu
            trigger={({ triggerRef, ...props }) => (
              <Button
                {...props}
                ref={triggerRef}
                appearance="default"
              >
                {responsiveMode === 'expanded' ? `Group: ${groupByLabel}` : 'Group'}
              </Button>
            )}
          >
            <DropdownItemGroup>
              {groupOptions.map(option => (
                <DropdownItem
                  key={option.value}
                  onClick={() => onGroupByChange?.(option.value)}
                >
                  {option.label}
                </DropdownItem>
              ))}
            </DropdownItemGroup>
          </DropdownMenu>
        )}

        {/* Sort button - configurable */}
        {showSort && (
          <DropdownMenu
            trigger={({ triggerRef, ...props }) => (
              <Button
                {...props}
                ref={triggerRef}
                appearance="default"
              >
                {responsiveMode === 'expanded' ? `Sort: ${sortByLabel}` : 'Sort'}
              </Button>
            )}
          >
            <DropdownItemGroup>
              {sortOptions.map(option => (
                <DropdownItem
                  key={option.value}
                  onClick={() => onSortChange?.(option.value)}
                >
                  {option.label}
                </DropdownItem>
              ))}
            </DropdownItemGroup>
          </DropdownMenu>
        )}
      </div>

      {/* Right side controls */}
      <div style={{ display: "flex", alignItems: "center", gap: token("space.100"), minWidth: "88px", justifyContent: "flex-end" }}>
        {/* Calendar specific controls */}
        {showCalendarControls && (
          <>
            <Button appearance="default" onClick={handleToday}>Today</Button>
            
            <div style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: token("space.100"),
            }}>
              <IconButton
                icon={ChevronLeftIcon}
                label="Previous month"
                appearance="subtle"
                onClick={handlePreviousMonth}
              />
              
              <span style={{ 
                fontSize: "14px",
                fontWeight: 500,
                color: token("color.text"),
                minWidth: "90px",
                textAlign: "center",
                display: "flex",
                alignItems: "center",
              }}>
                {currentMonth}
              </span>
              
              <IconButton
                icon={ChevronRightIcon}
                label="Next month"
                appearance="subtle"
                onClick={handleNextMonth}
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
                  {calendarViewMode}
                </Button>
              )}
            >
              <DropdownItemGroup>
                <DropdownItem onClick={() => onCalendarViewModeChange?.("Month")}>Month</DropdownItem>
                <DropdownItem onClick={() => onCalendarViewModeChange?.("Week")}>Week</DropdownItem>
                <DropdownItem onClick={() => onCalendarViewModeChange?.("Day")}>Day</DropdownItem>
              </DropdownItemGroup>
            </DropdownMenu>
          </>
        )}

        {/* View switcher icons */}
        {showViewSwitcher && (
          <>
            <IconButton
              icon={GridIcon}
              label="Grid view"
              appearance="default"
              isSelected={currentView === "grid"}
              onClick={() => onViewChange?.("grid")}
            />
            <IconButton
              icon={ListBulletedIcon}
              label="List view"
              appearance="default"
              isSelected={currentView === "list"}
              onClick={() => onViewChange?.("list")}
            />
          </>
        )}

        {/* View settings */}
        {showViewSettings && (
          <IconButton
            icon={CustomizeIcon}
            label="View settings"
            appearance="default"
            onClick={onViewSettingsClick}
            isSelected={isViewSettingsOpen}
          />
        )}

        {/* More actions */}
        {showMoreActions && (
          <IconButton
            icon={ShowMoreHorizontalIcon}
            label="More actions"
            appearance="default"
            onClick={onMoreActionsClick}
          />
        )}
      </div>
    </div>
  );
}