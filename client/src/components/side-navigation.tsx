/* eslint-disable import/no-extraneous-dependencies */
import { useLocation, useRoute } from "wouter";
import { useJiraData } from "@/contexts/jira-data";
import { generateSpaceAvatar } from "@/utils/space-utils";

import Avatar from "@atlaskit/avatar";
import CustomizeIcon from "@atlaskit/icon/core/customize";
import ClockIcon from "@atlaskit/icon/core/clock";
import LinkExternalIcon from "@atlaskit/icon/core/link-external";
import PersonAvatarIcon from "@atlaskit/icon/core/person-avatar";
import RoadmapIcon from "@atlaskit/icon/core/roadmap";
import StarUnstarredIcon from "@atlaskit/icon/core/star-unstarred";
import TeamsIcon from "@atlaskit/icon/core/teams";
import BoardIcon from "@atlaskit/icon/core/board";
import SpacesIcon from "@atlaskit/icon-lab/core/spaces";
import { HubIcon, JiraIcon, LoomIcon } from "@atlaskit/logo";
import {
  SideNav,
  SideNavContent,
  SideNavFooter,
} from "@atlaskit/navigation-system/layout/side-nav";
import { ButtonMenuItem } from "@atlaskit/navigation-system/side-nav-items/button-menu-item";
import {
  ExpandableMenuItem,
  ExpandableMenuItemContent,
  ExpandableMenuItemTrigger,
} from "@atlaskit/navigation-system/side-nav-items/expandable-menu-item";
import {
  FlyoutMenuItem,
  FlyoutMenuItemContent,
  FlyoutMenuItemTrigger,
} from "@atlaskit/navigation-system/side-nav-items/flyout-menu-item";
import { LinkMenuItem } from "@atlaskit/navigation-system/side-nav-items/link-menu-item";
import { MenuList } from "@atlaskit/navigation-system/side-nav-items/menu-list";
import {
  MenuSection,
  MenuSectionHeading,
} from "@atlaskit/navigation-system/side-nav-items/menu-section";
import { TopLevelSpacer } from "@atlaskit/navigation-system/side-nav-items/top-level-spacer";

export function SideNavigation({ isCollapsed }: { isCollapsed?: boolean }) {
  const [location, setLocation] = useLocation();
  const { spaces, boards, isLoading } = useJiraData();
  
  
  return (
    <SideNav id="uid14" defaultCollapsed={isCollapsed}>
      <SideNavContent>
        <MenuList>
          <LinkMenuItem
            isSelected={location === "/you"}
            href="#"
            onClick={(e: React.MouseEvent) => e.preventDefault()}
            elemBefore={<PersonAvatarIcon label="" />}
          >
            For you
          </LinkMenuItem>
          <FlyoutMenuItem>
            <FlyoutMenuItemTrigger elemBefore={<StarUnstarredIcon label="" />}>
              Starred
            </FlyoutMenuItemTrigger>
            <FlyoutMenuItemContent>Insert content here</FlyoutMenuItemContent>
          </FlyoutMenuItem>
          <FlyoutMenuItem>
            <FlyoutMenuItemTrigger elemBefore={<ClockIcon label="" />}>
              Recent
            </FlyoutMenuItemTrigger>
            <FlyoutMenuItemContent>Insert content here</FlyoutMenuItemContent>
          </FlyoutMenuItem>
          <FlyoutMenuItem>
            <FlyoutMenuItemTrigger elemBefore={<RoadmapIcon label="" />}>
              Plans
            </FlyoutMenuItemTrigger>
            <FlyoutMenuItemContent>Insert content here</FlyoutMenuItemContent>
          </FlyoutMenuItem>
          <ExpandableMenuItem isDefaultExpanded>
            <ExpandableMenuItemTrigger
              elemBefore={
                <SpacesIcon label="" color="currentColor" spacing="spacious" />
              }
            >
              Spaces
            </ExpandableMenuItemTrigger>
            <ExpandableMenuItemContent>
              {!isLoading && spaces.map((space) => {
                // Check if this space has boards (Big B boards)
                const spaceBoards = boards.filter(b => b.spaceId === space.id);
                
                // If this space has boards, make it expandable
                if (spaceBoards.length > 0) {
                  return (
                    <ExpandableMenuItem 
                      key={space.id}
                      isDefaultExpanded={true}
                    >
                      <ExpandableMenuItemTrigger
                        elemBefore={
                          <div style={{ 
                            borderRadius: "4px", 
                            overflow: "hidden",
                            display: "inline-block",
                            lineHeight: 0,
                          }}>
                            <Avatar 
                              label={space.name} 
                              size="xsmall" 
                              appearance="square"
                              src={generateSpaceAvatar(space.id)}
                              borderColor="transparent"
                            />
                          </div>
                        }
                      >
                        {space.name}
                      </ExpandableMenuItemTrigger>
                      <ExpandableMenuItemContent>
                        {spaceBoards
                          .sort((a, b) => a.order - b.order)
                          .map(board => (
                            <LinkMenuItem
                              key={board.id}
                              isSelected={location === `/space/${space.id}/board/${board.id}`}
                              href={`/space/${space.id}/board/${board.id}`}
                              onClick={(e: React.MouseEvent) => {
                                e.preventDefault();
                                setLocation(`/space/${space.id}/board/${board.id}`);
                              }}
                              elemBefore={<BoardIcon label="" size="small" />}
                            >
                              {board.name}
                            </LinkMenuItem>
                          ))}
                      </ExpandableMenuItemContent>
                    </ExpandableMenuItem>
                  );
                }
                
                // Regular spaces without boards
                return (
                  <LinkMenuItem
                    key={space.id}
                    isSelected={location === `/space/${space.id}` || (location === "/" && space.id === "marketing")}
                    href={`/space/${space.id}`}
                    onClick={(e: React.MouseEvent) => {
                      e.preventDefault();
                      setLocation(`/space/${space.id}`);
                    }}
                    elemBefore={
                      <div style={{ 
                        borderRadius: "4px", 
                        overflow: "hidden",
                        display: "inline-block",
                        lineHeight: 0,
                      }}>
                        <Avatar 
                          label={space.name} 
                          size="xsmall" 
                          appearance="square"
                          src={generateSpaceAvatar(space.id)}
                          borderColor="transparent"
                        />
                      </div>
                    }
                  >
                    {space.name}
                  </LinkMenuItem>
                );
              })}
            </ExpandableMenuItemContent>
          </ExpandableMenuItem>
          <LinkMenuItem href="#" onClick={(e: React.MouseEvent) => e.preventDefault()} elemBefore={<TeamsIcon label="" />}>
            Teams
          </LinkMenuItem>
        </MenuList>
        <TopLevelSpacer />
        <ButtonMenuItem elemBefore={<CustomizeIcon label="" />}>
          Customize sidebar
        </ButtonMenuItem>
      </SideNavContent>
      <SideNavFooter>{null}</SideNavFooter>
    </SideNav>
  );
}
