import { useState, useRef } from "react";
import Avatar from "@atlaskit/avatar";
import Button, { IconButton } from "@atlaskit/button/new";
import DropdownMenu, {
  DropdownItem,
  DropdownItemGroup,
} from "@atlaskit/dropdown-menu";
import FilterIcon from "@atlaskit/icon/core/filter";
import GridIcon from "@atlaskit/icon/core/grid";
import ListBulletedIcon from "@atlaskit/icon/core/list-bulleted";
import PeopleGroupIcon from "@atlaskit/icon/core/people-group";
import SearchIcon from "@atlaskit/icon/core/search";
import ShowMoreHorizontalIcon from "@atlaskit/icon/core/show-more-horizontal";
import SortAscendingIcon from "@atlaskit/icon/core/sort-ascending";
import Textfield from "@atlaskit/textfield";
import { token } from "@atlaskit/tokens";
import { FilterPopover } from "./filter-popover";
import type { FilterState } from "./filter-flyout";
import { AvatarStack } from "./avatar-stack";

interface ListViewControlsProps {
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  onGroupByChange?: (value: string) => void;
  onSortChange?: (value: string) => void;
  onFiltersChange?: (filters: FilterState) => void;
  currentFilters?: FilterState;
}

export function ListViewControls({
  searchPlaceholder = "Search work",
  onSearchChange,
  onGroupByChange,
  onSortChange,
  onFiltersChange,
  currentFilters,
}: ListViewControlsProps) {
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
            placeholder="Search work"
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

        <Button
          appearance="default"
          iconBefore={PeopleGroupIcon}
        >
          Group
        </Button>

        <Button
          appearance="default"
          iconBefore={SortAscendingIcon}
        >
          Sort
        </Button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: token("space.100"), minWidth: "136px", justifyContent: "flex-end" }}>
        <IconButton
          icon={GridIcon}
          label="Grid view"
          appearance="default"
          isSelected
        />

        <IconButton
          icon={ListBulletedIcon}
          label="List view"
          appearance="default"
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
