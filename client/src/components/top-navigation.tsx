/* eslint-disable import/no-extraneous-dependencies, @atlaskit/design-system/no-html-anchor, @atlaskit/ui-styling-standard/enforce-style-prop, no-console */
import React, { useState } from "react";

import Avatar from "@atlaskit/avatar";
import Badge from "@atlaskit/badge";
import Button, { IconButton } from "@atlaskit/button/new";
import AppSwitcherIcon from "@atlaskit/icon/core/app-switcher";
import SearchIcon from "@atlaskit/icon/core/search";
import SidebarCollapseIcon from "@atlaskit/icon/core/sidebar-collapse";
import SidebarExpandIcon from "@atlaskit/icon/core/sidebar-expand";
// import rovoLogo from "@assets/rovo-logo-animated.svg";
import {
  TopNav,
  TopNavEnd,
  TopNavMiddle,
  TopNavStart,
} from "@atlaskit/navigation-system/layout/top-nav";
import {
  CreateButton,
  Help,
  Notifications,
} from "@atlaskit/navigation-system/top-nav-items";
import { Text } from "@atlaskit/primitives/compiled";
import Textfield from "@atlaskit/textfield";
import { token } from "@atlaskit/tokens";

import { navigationConfig } from "../config/navigation";
import { CreateWorkItemModal } from "./create-work-item-modal";

export function TopNavigation({ isCollapsed, toggleSidebar, toggleChat }: { isCollapsed?: boolean; toggleSidebar: () => void; toggleChat?: () => void }) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <>
      <CreateWorkItemModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
      <TopNav>
      <TopNavStart>
        <IconButton 
          icon={isCollapsed ? SidebarExpandIcon : SidebarCollapseIcon} 
          appearance="subtle" 
          label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggleSidebar}
        />
        <IconButton icon={AppSwitcherIcon} appearance="subtle" label="" />
        <a
          href={navigationConfig.logoHref}
          style={{
            display: "flex",
            alignItems: "center",
            gap: token("space.100"),
            textDecoration: "none",
            color: "inherit",
            paddingLeft: token("space.050"),
          }}
        >
          {navigationConfig.productIcon}
          <Text weight="medium">{navigationConfig.productName}</Text>
        </a>
      </TopNavStart>

      <TopNavMiddle>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: token("space.100"), width: "100%" }}>
          <div style={{ flex: 1, maxWidth: "780px" }}>
            <Textfield
              placeholder="Search"
              elemBeforeInput={
                <div style={{ paddingLeft: token("space.100"), display: "flex", alignItems: "center" }}>
                  <SearchIcon label="" color="currentColor" />
                </div>
              }
              aria-label="Search"
              style={{ height: "32px" }}
            />
          </div>
          <CreateButton onClick={() => setIsCreateModalOpen(true)}>
            {navigationConfig.createButtonLabel}
          </CreateButton>
        </div>
      </TopNavMiddle>

      <TopNavEnd>
        <Button 
          iconBefore={() => (
            <div
              style={{ 
                width: '16px',
                height: '16px',
                display: 'block',
                backgroundColor: token('color.icon.accent.purple'),
                borderRadius: '3px',
              }}
            />
          )}
          onClick={toggleChat}
        >
          Ask Rovo
        </Button>
        <Notifications
          label={navigationConfig.notificationLabel}
          badge={() => (
            <Badge appearance="important">
              {navigationConfig.notificationCount}
            </Badge>
          )}
          onClick={() => console.log("Notifications clicked")}
        />
        <Help
          label={navigationConfig.helpLabel}
          onClick={() => console.log("Help clicked")}
        />
        <Avatar
          src={navigationConfig.avatarSrc}
          size="small"
          onClick={() => console.log("Avatar clicked")}
        />
      </TopNavEnd>
    </TopNav>
    </>
  );
}
