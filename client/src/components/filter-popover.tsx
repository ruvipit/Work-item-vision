import { useEffect, useRef } from "react";
import { FilterFlyout, type FilterState } from "./filter-flyout";

interface FilterPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement>;
  onFiltersChange?: (filters: FilterState) => void;
  currentFilters?: FilterState;
}

export function FilterPopover({ isOpen, onClose, triggerRef, onFiltersChange, currentFilters }: FilterPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen || !triggerRef.current) return null;

  const rect = triggerRef.current.getBoundingClientRect();
  const top = rect.bottom + 8;
  const left = rect.left;

  return (
    <div
      ref={popoverRef}
      style={{
        position: "fixed",
        top: `${top}px`,
        left: `${left}px`,
        zIndex: 999,
        height: "428px",
        width: "600px",
      }}
    >
      <FilterFlyout 
        onClose={onClose} 
        onFiltersChange={onFiltersChange}
        currentFilters={currentFilters}
      />
    </div>
  );
}