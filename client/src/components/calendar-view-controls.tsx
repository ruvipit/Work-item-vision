import { useState, useRef } from "react";
import Button, { IconButton } from "@atlaskit/button/new";
import DropdownMenu, {
  DropdownItem,
  DropdownItemGroup,
} from "@atlaskit/dropdown-menu";
import CalendarIcon from "@atlaskit/icon/core/calendar";
import ChevronDownIcon from "@atlaskit/icon/core/chevron-down";
import ChevronLeftIcon from "@atlaskit/icon/core/chevron-left";
import ChevronRightIcon from "@atlaskit/icon/core/chevron-right";
import SearchIcon from "@atlaskit/icon/core/search";
import CustomizeIcon from "@atlaskit/icon/core/customize";
import FilterIcon from "@atlaskit/icon/core/filter";
import Heading from "@atlaskit/heading";
import { Text } from "@atlaskit/primitives/compiled";
import Select from "@atlaskit/select";
import Textfield from "@atlaskit/textfield";
import Toggle from "@atlaskit/toggle";
import { token } from "@atlaskit/tokens";
import { FilterPopover } from "./filter-popover";
import type { FilterState } from "./filter-flyout";
import { AvatarStack } from "./avatar-stack";

interface CalendarViewControlsProps {
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  onFilterClick?: () => void;
  currentDate?: Date;
  onMonthChange?: (date: Date) => void;
  viewMode?: string;
  onViewModeChange?: (mode: string) => void;
  showWeekends?: boolean;
  onShowWeekendsChange?: (show: boolean) => void;
  hideDoneItems?: boolean;
  onHideDoneItemsChange?: (hide: boolean) => void;
  onFiltersChange?: (filters: FilterState) => void;
  currentFilters?: FilterState;
}

export function CalendarViewControls({
  searchPlaceholder = "Search calendar",
  onSearchChange,
  onFilterClick,
  currentDate = new Date(),
  onMonthChange,
  viewMode = "Month",
  onViewModeChange,
  showWeekends = true,
  onShowWeekendsChange,
  hideDoneItems = false,
  onHideDoneItemsChange,
  onFiltersChange,
  currentFilters,
}: CalendarViewControlsProps) {
  const [searchValue, setSearchValue] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const [openWorkItems, setOpenWorkItems] = useState(true);
  const [showWorkItemKey, setShowWorkItemKey] = useState(true);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    onSearchChange?.(value);
  };

  const handlePreviousMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    onMonthChange?.(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    onMonthChange?.(newDate);
  };

  const handleToday = () => {
    onMonthChange?.(new Date());
  };

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const currentMonth = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;


  return (
    <div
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
      <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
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

        <AvatarStack />

        <Button
          ref={filterButtonRef}
          appearance="default"
          iconBefore={FilterIcon}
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
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: token("space.100"), minWidth: "460px", justifyContent: "flex-end" }}>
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
              {viewMode}
            </Button>
          )}
        >
          <DropdownItemGroup>
            <DropdownItem onClick={() => onViewModeChange?.("Month")}>Month</DropdownItem>
            <DropdownItem onClick={() => onViewModeChange?.("Week")}>Week</DropdownItem>
            <DropdownItem onClick={() => onViewModeChange?.("Day")}>Day</DropdownItem>
          </DropdownItemGroup>
        </DropdownMenu>

        <DropdownMenu
          trigger={({ triggerRef, ...props }) => (
            <IconButton
              {...props}
              ref={triggerRef}
              icon={CustomizeIcon}
              label="View settings"
              appearance="default"
            />
          )}
        >
          <div style={{ width: "420px", padding: token("space.300") }}>
            <Heading size="small">Settings</Heading>
            
            <div style={{ 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "space-between",
              marginTop: token("space.300"),
            }}>
              <Text>Open work items in sidebar</Text>
              <Toggle
                isChecked={openWorkItems}
                onChange={() => setOpenWorkItems(!openWorkItems)}
              />
            </div>

            <div style={{ marginTop: token("space.300") }}>
              <Heading size="xsmall">View options</Heading>
              
              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "space-between",
                marginTop: token("space.200"),
              }}>
                <Text>Hide done work items</Text>
                <Toggle
                  isChecked={hideDoneItems}
                  onChange={() => onHideDoneItemsChange?.(!hideDoneItems)}
                />
              </div>

              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "space-between",
                marginTop: token("space.200"),
              }}>
                <Text>Work item key</Text>
                <Toggle
                  isChecked={showWorkItemKey}
                  onChange={() => setShowWorkItemKey(!showWorkItemKey)}
                />
              </div>
            </div>

            <div style={{ 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "space-between",
              marginTop: token("space.300"),
              paddingTop: token("space.300"),
              borderTop: `1px solid ${token("color.border")}`,
            }}>
              <Text>Colour by</Text>
              <div style={{ width: "180px" }}>
                <Select
                  inputId="colour-by"
                  options={[
                    { label: "None", value: "none" },
                    { label: "Priority", value: "priority" },
                    { label: "Status", value: "status" },
                  ]}
                  defaultValue={{ label: "None", value: "none" }}
                />
              </div>
            </div>

            <div style={{ marginTop: token("space.300"), paddingTop: token("space.300"), borderTop: `1px solid ${token("color.border")}` }}>
              <Heading size="xsmall">Week settings</Heading>
              
              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "space-between",
                marginTop: token("space.200"),
              }}>
                <Text>Show weekends</Text>
                <Toggle
                  isChecked={showWeekends}
                  onChange={() => onShowWeekendsChange?.(!showWeekends)}
                />
              </div>

              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "space-between",
                marginTop: token("space.200"),
              }}>
                <Text>Week starts on</Text>
                <div style={{ width: "200px" }}>
                  <Select
                    inputId="week-starts"
                    options={[
                      { label: "Monday", value: "monday" },
                      { label: "Sunday", value: "sunday" },
                    ]}
                    defaultValue={{ label: "Monday", value: "monday" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </DropdownMenu>
      </div>
    </div>
  );
}
