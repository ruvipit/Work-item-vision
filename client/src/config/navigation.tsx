/* eslint-disable import/no-extraneous-dependencies */
import React from "react";

import { JiraIcon } from "@atlaskit/logo";

/**
 * Configuration for the top navigation
 */
export const navigationConfig = {
  logoHref: "/",
  productName: "Jira",
  productIcon: <JiraIcon appearance="brand" size="small" />,
  appSwitcherLabel: "App switcher",
  searchLabel: "Search",
  searchPlaceholder: "Search",
  createButtonLabel: "Create",
  notificationCount: "5+",
  notificationLabel: "Notifications",
  helpLabel: "Help",
  avatarSrc:
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
  sideNavDefaultWidth: 280,
};
