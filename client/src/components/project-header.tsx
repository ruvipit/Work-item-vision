import { useState, useCallback, useEffect } from "react";
import Avatar from "@atlaskit/avatar";
import Breadcrumbs, { BreadcrumbsItem } from "@atlaskit/breadcrumbs";
import Button, { IconButton } from "@atlaskit/button/new";
import DropdownMenu, {
  DropdownItem,
  DropdownItemGroup,
} from "@atlaskit/dropdown-menu";
import Lozenge from "@atlaskit/lozenge";
import AddIcon from "@atlaskit/icon/core/add";
import AngleBracketsIcon from "@atlaskit/icon/core/angle-brackets";
import ArchiveBoxIcon from "@atlaskit/icon/core/archive-box";
import AttachmentIcon from "@atlaskit/icon/core/attachment";
import AutomationIcon from "@atlaskit/icon/core/automation";
import BacklogIcon from "@atlaskit/icon/core/backlog";
import BoardIcon from "@atlaskit/icon/core/board";
import CalendarIcon from "@atlaskit/icon/core/calendar";
import CheckboxCheckedIcon from "@atlaskit/icon/core/checkbox-checked";
import ChevronRightIcon from "@atlaskit/icon/core/chevron-right";
import DecisionIcon from "@atlaskit/icon/core/decision";
import EmojiIcon from "@atlaskit/icon/core/emoji";
import FormIcon from "@atlaskit/icon/core/form";
import GrowDiagonalIcon from "@atlaskit/icon/core/grow-diagonal";
import ImageIcon from "@atlaskit/icon/core/image";
import InboxIcon from "@atlaskit/icon/core/inbox";
import LinkIcon from "@atlaskit/icon/core/link";
import ListBulletedIcon from "@atlaskit/icon/core/list-bulleted";
import PageIcon from "@atlaskit/icon/core/page";
import PersonIcon from "@atlaskit/icon/core/person";
import RoadmapIcon from "@atlaskit/icon/core/roadmap";
import SettingsIcon from "@atlaskit/icon/core/settings";
import ShareIcon from "@atlaskit/icon/core/share";
import ShowMoreHorizontalIcon from "@atlaskit/icon/core/show-more-horizontal";
import StarStarredIcon from "@atlaskit/icon/core/star-starred";
import WorkItemIcon from "@atlaskit/icon/core/work-item";
import PageHeader from "@atlaskit/page-header";
import Tabs, { Tab, TabList } from "@atlaskit/tabs";
import { token } from "@atlaskit/tokens";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface ProjectHeaderProps {
  spaceName: string;
  spaceAvatar?: string;
  spaceIcon?: any; // ADS icon component
  selectedTab: string;
  onTabChange: (tab: string) => void;
  views?: Array<{
    id: string;
    name: string;
    type: string;
    order?: number;
  }>;
  breadcrumbs?: Array<{
    text: string;
    href?: string;
  }>;
  spaceId?: string; // For saving view order
  onViewOrderChange?: (viewOrders: { id: string; order: number }[]) => void;
  onAddView?: (viewType: string, viewName: string) => Promise<void>;
}

type TabItem = {
  id: string;
  label: string;
  icon: any;
};

const initialTabs: TabItem[] = [
  { id: "list", label: "List", icon: ListBulletedIcon },
  { id: "board", label: "Board", icon: BoardIcon },
  { id: "calendar", label: "Calendar", icon: CalendarIcon },
  { id: "timeline", label: "Timeline", icon: RoadmapIcon },
  { id: "forms", label: "Forms", icon: FormIcon },
];

function SortableTab({ 
  tab, 
  index, 
  totalTabs,
  onMoveLeft,
  onMoveRight,
  onRemove,
  onSetDefault,
  onRename,
  activeId,
  overId,
}: { 
  tab: TabItem; 
  index: number;
  totalTabs: number;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onRemove: () => void;
  onSetDefault: () => void;
  onRename: () => void;
  activeId: string | null;
  overId: string | null;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tab.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const Icon = tab.icon;
  const showMenu = isHovered || isMenuOpen;
  const isOver = overId === tab.id && activeId !== tab.id;

  return (
    <div 
      ref={setNodeRef} 
      style={{ 
        ...style, 
        position: "relative",
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      {isOver && (
        <div
          style={{
            position: "absolute",
            left: "-2px",
            top: "50%",
            transform: "translateY(-50%)",
            height: "24px",
            width: "3px",
            backgroundColor: token("color.border.brand"),
            zIndex: 1000,
            borderRadius: "2px",
          }}
        />
      )}
      <Tab>
        <div 
          style={{ display: "flex", alignItems: "center", gap: token("space.075") }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ display: "flex", alignItems: "center" }}
          >
            {showMenu ? (
              <DropdownMenu
                onOpenChange={(attrs) => setIsMenuOpen(attrs.isOpen)}
                trigger={({ triggerRef, isSelected, testId, ...props }) => (
                  <button
                    {...props}
                    ref={triggerRef}
                    data-testid={testId}
                    style={{
                      border: "none",
                      background: "none",
                      padding: 0,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "16px",
                      height: "16px",
                    }}
                    aria-label="More actions"
                  >
                    <ShowMoreHorizontalIcon label="" size="small" />
                  </button>
                )}
              >
                <DropdownItemGroup>
                  <DropdownItem onClick={onSetDefault}>
                    Set as default
                  </DropdownItem>
                  <DropdownItem onClick={onRename}>
                    Rename
                  </DropdownItem>
                </DropdownItemGroup>
                <DropdownItemGroup hasSeparator>
                  <DropdownItem 
                    onClick={onMoveLeft}
                    isDisabled={index === 0}
                  >
                    Move tab left
                  </DropdownItem>
                  <DropdownItem 
                    onClick={onMoveRight}
                    isDisabled={index === totalTabs - 1}
                  >
                    Move tab right
                  </DropdownItem>
                </DropdownItemGroup>
                <DropdownItemGroup hasSeparator>
                  <DropdownItem onClick={onRemove}>
                    Remove
                  </DropdownItem>
                </DropdownItemGroup>
              </DropdownMenu>
            ) : (
              <div style={{ width: "16px", height: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon label="" size="small" />
              </div>
            )}
          </div>
          <div {...attributes} {...listeners} style={{ cursor: isDragging ? "grabbing" : "grab" }}>
            {tab.label}
          </div>
        </div>
      </Tab>
    </div>
  );
}

const allViews: TabItem[] = [
  { id: "board", label: "Board", icon: BoardIcon },
  { id: "list", label: "List", icon: ListBulletedIcon },
  { id: "calendar", label: "Calendar", icon: CalendarIcon },
  { id: "timeline", label: "Timeline", icon: RoadmapIcon },
  { id: "forms", label: "Forms", icon: FormIcon },
  { id: "backlog", label: "Backlog", icon: BacklogIcon },
  { id: "approvals", label: "Approvals", icon: DecisionIcon },
  { id: "archived", label: "Archived work items", icon: InboxIcon },
  { id: "attachments", label: "Attachments", icon: AttachmentIcon },
  { id: "pages", label: "Pages", icon: PageIcon },
  { id: "shortcuts", label: "Shortcuts", icon: LinkIcon },
];

export function ProjectHeader({
  spaceName,
  spaceAvatar,
  spaceIcon,
  selectedTab,
  onTabChange,
  views,
  breadcrumbs,
  spaceId,
  onViewOrderChange,
  onAddView,
}: ProjectHeaderProps) {
  // Map view types to icons
  const getIconForViewType = (type: string) => {
    switch(type) {
      case 'board': return BoardIcon;
      case 'list': return ListBulletedIcon;
      case 'calendar': return CalendarIcon;
      case 'timeline': return RoadmapIcon;
      case 'forms': return FormIcon;
      case 'backlog': return BacklogIcon;
      case 'approvals': return DecisionIcon;
      case 'pages': return PageIcon;
      default: return ListBulletedIcon;
    }
  };

  // Convert views to TabItems or use default tabs, sorted by order
  const viewsToTabs = views 
    ? views
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map(view => ({
          id: view.id,
          label: view.name,
          icon: getIconForViewType(view.type)
        }))
    : initialTabs;

  const [tabs, setTabs] = useState<TabItem[]>(viewsToTabs);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  
  // Update tabs when views change
  useEffect(() => {
    if (views) {
      setTabs(views.map(view => ({
        id: view.id,
        label: view.name,
        icon: getIconForViewType(view.type)
      })));
    }
  }, [views]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = useCallback((event: { active: { id: string | number } }) => {
    setActiveId(event.active.id as string);
  }, []);

  const handleDragOver = useCallback((event: { active: { id: string | number }; over: { id: string | number } | null }) => {
    const { over } = event;
    setOverId(over ? (over.id as string) : null);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setTabs((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        const newItems = arrayMove(items, oldIndex, newIndex);
        
        // Notify parent of new order
        if (onViewOrderChange && spaceId) {
          const viewOrders = newItems.map((item, index) => ({
            id: item.id,
            order: index
          }));
          onViewOrderChange(viewOrders);
        }
        
        return newItems;
      });
    }
    
    setActiveId(null);
    setOverId(null);
  }, [onViewOrderChange, spaceId]);

  const handleMoveLeft = (tabId: string) => {
    setTabs((items) => {
      const index = items.findIndex((item) => item.id === tabId);
      if (index > 0) {
        return arrayMove(items, index, index - 1);
      }
      return items;
    });
  };

  const handleMoveRight = (tabId: string) => {
    setTabs((items) => {
      const index = items.findIndex((item) => item.id === tabId);
      if (index < items.length - 1) {
        return arrayMove(items, index, index + 1);
      }
      return items;
    });
  };

  const handleRemove = (tabId: string) => {
    setTabs((items) => items.filter((item) => item.id !== tabId));
  };

  const handleSetDefault = (tabId: string) => {
    console.log("Set as default:", tabId);
  };

  const handleRename = (tabId: string) => {
    console.log("Rename:", tabId);
  };

  const handleAddView = async (viewTypeId: string) => {
    const viewTemplate = allViews.find(v => v.id === viewTypeId);
    if (!viewTemplate) return;
    
    if (onAddView) {
      // Call the parent's onAddView handler to create the view via API
      await onAddView(viewTypeId, viewTemplate.label);
    }
  };

  // Show all possible view types from allViews
  const removedViews = allViews;

  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        backgroundColor: token("elevation.surface"),
        zIndex: 1,
        borderBottom: `1px solid ${token("color.border")}`,
      }}
    >
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div
          style={{
            paddingInline: token("space.300"),
            paddingTop: token("space.150"),
            marginBottom: "-16px",
          }}
        >
          <Breadcrumbs>
            {breadcrumbs.map((crumb, index) => (
              <BreadcrumbsItem 
                key={index}
                text={crumb.text} 
                href={crumb.href || "#"} 
                onClick={(e: React.MouseEvent) => {
                  if (!crumb.href) e.preventDefault();
                }}
              />
            ))}
          </Breadcrumbs>
        </div>
      )}

      <div style={{ paddingInline: token("space.300"), marginBottom: "-12px" }}>
        <PageHeader
          breadcrumbs={<div />}
          actions={
            <div style={{ display: "flex", gap: token("space.100") }}>
              <IconButton
                icon={ShareIcon}
                label="Share"
                appearance="subtle"
                spacing="compact"
              />
              <IconButton
                icon={AutomationIcon}
                label="Automation"
                appearance="subtle"
                spacing="compact"
              />
              <IconButton
                icon={GrowDiagonalIcon}
                label="Grow diagram"
                appearance="subtle"
                spacing="compact"
              />
            </div>
          }
        >
          <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
            {spaceIcon ? (
              <div style={{ 
                display: "inline-flex",
                alignItems: "center",
              }}>
                {(() => {
                  const Icon = spaceIcon;
                  return <Icon label="" size="medium" />;
                })()}
              </div>
            ) : (
              <div style={{ 
                borderRadius: "6px", 
                overflow: "hidden",
                display: "inline-block",
              }}>
                <Avatar
                  label={spaceName}
                  size="small"
                  appearance="square"
                  src={spaceAvatar}
                />
              </div>
            )}
            <span
              style={{
                fontSize: "20px",
                fontWeight: 500,
                color: token("color.text"),
              }}
            >
              {spaceName}
            </span>
            <DropdownMenu
              trigger={({ triggerRef, ...props }) => (
                <IconButton
                  {...props}
                  ref={triggerRef}
                  icon={ShowMoreHorizontalIcon}
                  label="More actions"
                  appearance="subtle"
                  spacing="compact"
                />
              )}
            >
              <DropdownItemGroup>
                <DropdownItem
                  elemBefore={<StarStarredIcon label="" color={token("color.icon.warning")} />}
                >
                  Remove from starred
                </DropdownItem>
                <DropdownItem
                  elemBefore={<PersonIcon label="" />}
                >
                  Add people
                </DropdownItem>
                <DropdownItem
                  elemBefore={<PageIcon label="" />}
                  elemAfter={<Lozenge appearance="default">ENTERPRISE</Lozenge>}
                >
                  Save as template
                </DropdownItem>
                <DropdownItem
                  elemBefore={<ImageIcon label="" />}
                  elemAfter={<ChevronRightIcon label="" />}
                >
                  Set space background
                </DropdownItem>
                <DropdownItem
                  elemBefore={<SettingsIcon label="" />}
                >
                  Space settings
                </DropdownItem>
              </DropdownItemGroup>
              <DropdownItemGroup hasSeparator>
                <DropdownItem
                  elemBefore={<ArchiveBoxIcon label="" />}
                >
                  Archive space
                </DropdownItem>
              </DropdownItemGroup>
            </DropdownMenu>
          </div>
        </PageHeader>
      </div>

      <div style={{ overflow: "hidden", marginBottom: "-1px", position: "relative" }}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <Tabs
            id="project-tabs"
            onChange={(index) => {
              onTabChange(tabs[index].id);
            }}
            selected={tabs.findIndex((tab) => tab.id === selectedTab)}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                paddingLeft: token("space.300"),
                paddingRight: token("space.300"),
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: token("space.100") }}>
                <SortableContext
                  items={tabs.map((tab) => tab.id)}
                  strategy={horizontalListSortingStrategy}
                >
                  <TabList>
                    {tabs.map((tab, index) => (
                      <SortableTab 
                        key={tab.id} 
                        tab={tab} 
                        index={index}
                        totalTabs={tabs.length}
                        onMoveLeft={() => handleMoveLeft(tab.id)}
                        onMoveRight={() => handleMoveRight(tab.id)}
                        onRemove={() => handleRemove(tab.id)}
                        onSetDefault={() => handleSetDefault(tab.id)}
                        onRename={() => handleRename(tab.id)}
                        activeId={activeId}
                        overId={overId}
                      />
                    ))}
                  </TabList>
                </SortableContext>
                <DropdownMenu
                  trigger={({ triggerRef, ...props }) => (
                    <IconButton
                      {...props}
                      ref={triggerRef}
                      icon={AddIcon}
                      label="Add view"
                      appearance="subtle"
                      spacing="compact"
                    />
                  )}
                >
                  <DropdownItemGroup>
                    {removedViews.length > 0 ? (
                      removedViews.map((view) => {
                        const ViewIcon = view.icon;
                        return (
                          <DropdownItem
                            key={view.id}
                            onClick={() => handleAddView(view.id)}
                            elemBefore={<ViewIcon label="" />}
                          >
                            {view.label}
                          </DropdownItem>
                        );
                      })
                    ) : (
                      <DropdownItem isDisabled>No views to add</DropdownItem>
                    )}
                  </DropdownItemGroup>
                </DropdownMenu>
              </div>
            </div>
          </Tabs>
          <DragOverlay>
            {activeId ? (
              <div style={{ 
                opacity: 0.8,
                padding: token("space.100"),
                backgroundColor: token("color.background.neutral"),
                borderRadius: token("border.radius"),
                boxShadow: token("elevation.shadow.overlay"),
              }}>
                {tabs.find(t => t.id === activeId)?.label}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
