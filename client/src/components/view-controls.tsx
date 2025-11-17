import { useState, useRef } from "react";
import Button, { IconButton } from "@atlaskit/button/new";
import DropdownMenu, {
  DropdownItem,
  DropdownItemGroup,
} from "@atlaskit/dropdown-menu";
import ChevronDownIcon from "@atlaskit/icon/core/chevron-down";
import SearchIcon from "@atlaskit/icon/core/search";
import CustomizeIcon from "@atlaskit/icon/core/customize";
import ShowMoreHorizontalIcon from "@atlaskit/icon/core/show-more-horizontal";
import FilterIcon from "@atlaskit/icon/core/filter";
import Textfield from "@atlaskit/textfield";
import { token } from "@atlaskit/tokens";
import { FilterPopover } from "./filter-popover";
import type { FilterState } from "./filter-flyout";
import { AvatarStack } from "./avatar-stack";

interface ViewControlsProps {
  viewName: string;
  searchPlaceholder?: string;
  filterCount?: number;
  groupByLabel?: string;
  onSearchChange?: (value: string) => void;
  onFilterClick?: () => void;
  onGroupByChange?: (value: string) => void;
  onViewSettingsClick?: () => void;
  isViewSettingsOpen?: boolean;
  onFiltersChange?: (filters: FilterState) => void;
  currentFilters?: FilterState;
}

export function ViewControls({
  viewName,
  searchPlaceholder = `Search ${viewName.toLowerCase()}`,
  filterCount = 0,
  groupByLabel = "Status",
  onSearchChange,
  onFilterClick,
  onGroupByChange,
  onViewSettingsClick,
  isViewSettingsOpen = false,
  onFiltersChange,
  currentFilters,
}: ViewControlsProps) {
  const [searchValue, setSearchValue] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    onSearchChange?.(value);
  };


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

      <div style={{ display: "flex", alignItems: "center", gap: token("space.100"), minWidth: "220px", justifyContent: "flex-end" }}>
        <DropdownMenu
          trigger={({ triggerRef, ...props }) => (
            <Button
              {...props}
              ref={triggerRef}
              appearance="default"
            >
              Group: {groupByLabel}
            </Button>
          )}
        >
          <DropdownItemGroup>
            <DropdownItem onClick={() => onGroupByChange?.("Status")}>
              Status
            </DropdownItem>
            <DropdownItem onClick={() => onGroupByChange?.("Assignee")}>
              Assignee
            </DropdownItem>
            <DropdownItem onClick={() => onGroupByChange?.("Priority")}>
              Priority
            </DropdownItem>
            <DropdownItem onClick={() => onGroupByChange?.("None")}>
              None
            </DropdownItem>
          </DropdownItemGroup>
        </DropdownMenu>

        <IconButton
          icon={CustomizeIcon}
          label="View settings"
          appearance="default"
          onClick={onViewSettingsClick}
          isSelected={isViewSettingsOpen}
        />

        <IconButton
          icon={ShowMoreHorizontalIcon}
          label="More actions"
          appearance="default"
        />
      </div>
    </div>
  );
}
