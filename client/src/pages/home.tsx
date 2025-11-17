/* eslint-disable import/no-extraneous-dependencies, @repo/internal/fs/filename-pattern-match, @atlaskit/ui-styling-standard/enforce-style-prop, @atlassian/tangerine/import/entry-points, @atlaskit/ui-styling-standard/no-global-styles */
import React from "react";

import AppProvider from "@atlaskit/app-provider";
import { Code } from "@atlaskit/code";
import Heading from "@atlaskit/heading";
import { Main } from "@atlaskit/navigation-system/layout/main";
import { Root as PageLayoutRoot } from "@atlaskit/navigation-system/layout/root";
import { Stack, Text } from "@atlaskit/primitives/compiled";
import { token } from "@atlaskit/tokens";

import { SideNavigation } from "../components/side-navigation";
import { TopNavigation } from "../components/top-navigation";
import { resolveFeatureFlags } from "../utils/feature-flags";
import { ThemeWrapper } from "../utils/theme-wrapper";

// CSS imports - CRITICAL for proper display until we setup bundling properly
// <!-- INJECT_VITE_BUNDLE_DEPS_HERE -->
import "../styles/globals.css";

resolveFeatureFlags();

export default function App() {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isChatVisible, setIsChatVisible] = React.useState(true);
  const [isMobile, setIsMobile] = React.useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const closeSidebar = React.useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      // On mobile, toggle overlay sidebar
      setIsSidebarOpen(!isSidebarOpen);
    } else {
      // On desktop, toggle collapse state
      setIsCollapsed(!isCollapsed);
    }
  }, [isCollapsed, isMobile, isSidebarOpen]);

  React.useEffect(() => {
    resolveFeatureFlags();

    // Check initial window width
    const checkWindowSize = () => {
      const mobile = window.innerWidth < 768; // Breakpoint for mobile view
      setIsMobile(mobile);
      
      // Auto-collapse sidebar on mobile
      if (mobile) {
        setIsCollapsed(true);
        setIsSidebarOpen(false); // Close sidebar when switching to mobile
      }
    };

    checkWindowSize();

    // Listen for window resize
    window.addEventListener('resize', checkWindowSize);

    return () => {
      window.removeEventListener('resize', checkWindowSize);
    };
  }, []);

  // Handle escape key to close mobile sidebar
  React.useEffect(() => {
    if (isMobile && isSidebarOpen) {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          closeSidebar();
        }
      };

      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isMobile, isSidebarOpen, closeSidebar]);

  const toggleChat = React.useCallback(() => {
    setIsChatVisible(!isChatVisible);
  }, [isChatVisible]);

  const closeChat = React.useCallback(() => {
    setIsChatVisible(false);
  }, []);

  return (
    <AppProvider
      defaultTheme={{
        typography: "typography-refreshed",
        shape: "shape",
      }}
    >
      <ThemeWrapper>
        <PageLayoutRoot>
          <TopNavigation
            toggleSidebar={toggleSidebar}
            isCollapsed={isMobile ? true : isCollapsed}
            toggleChat={toggleChat}
          />
          
          {/* Mobile overlay sidebar */}
          {isMobile && isSidebarOpen && (
            <>
              {/* Backdrop */}
              <div
                style={{
                  position: "fixed",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: "rgba(0, 0, 0, 0.5)",
                  zIndex: 499,
                }}
                onClick={closeSidebar}
              />
              {/* Sidebar overlay */}
              <div
                style={{
                  position: "fixed",
                  top: 0,
                  left: 0,
                  height: "100%",
                  width: "280px",
                  zIndex: 500,
                  backgroundColor: token("elevation.surface"),
                  boxShadow: token("elevation.shadow.overlay"),
                  transition: "transform 0.3s ease-in-out",
                  transform: isSidebarOpen ? "translateX(0)" : "translateX(-100%)",
                }}
              >
                <SideNavigation />
              </div>
            </>
          )}
          
          {/* Desktop sidebar */}
          {!isMobile && !isCollapsed && (
            <SideNavigation />
          )}
          
          <Main>
            <div
              style={{
                position: "sticky",
                top: 0,
                paddingInline: token("space.100"),
                paddingBlock: token("space.050"),
                borderBottom: `${token("border.width")} solid ${token("color.border")}`,
                marginBottom: token("space.200"),
                backgroundColor: token("elevation.surface"),
              }}
            >
              Sticky header
            </div>
            <div
              style={{
                width: "100%",
                margin: "0 auto",
                paddingLeft: token("space.500"),
                paddingRight: token("space.500"),
              }}
            >
              <Stack space="space.400">
                <Stack space="space.200">
                  <Heading size="xxlarge">
                    Atlassian Core Template (Fast)
                  </Heading>
                  <Text>
                    Welcome! This template is built for speed and flexibility
                    whilst reducing the amount of errors. Its intended for
                    simple ideas where the amount of ADS isn't as important.
                    Follow the instructions below to configure the template to
                    your specification.
                  </Text>
                </Stack>
                <Stack space="space.200">
                  <Heading size="xxlarge">Using this template</Heading>
                  <Stack space="space.200">
                    <Heading size="small">1. Update the top left logo</Heading>
                    <Text>
                      You can change the logo through a simple config update.
                    </Text>
                    <Stack space="space.100" as="ul">
                      <li>
                        <Text>
                          Modify <Code>config/navigation.tsx</Code> to adjust
                          the <Code>productName</Code> to be "Jira" and{" "}
                          <Code>productIcon</Code> to use <Code>JiraIcon</Code>
                        </Text>
                      </li>
                      <li>
                        <Text>
                          Modify <Code>config/navigation.tsx</Code> to adjust
                          the <Code>productName</Code> to be "Confluence" and{" "}
                          <Code>productIcon</Code> to use{" "}
                          <Code>ConfluenceIcon</Code>
                        </Text>
                      </li>
                      <li>
                        <Text>
                          Modify <Code>config/navigation.tsx</Code> to adjust
                          the <Code>productName</Code> to be "Bitbucket" and{" "}
                          <Code>productIcon</Code> to use{" "}
                          <Code>BitbucketIcon</Code>
                        </Text>
                      </li>
                    </Stack>
                  </Stack>
                  <Stack space="space.200">
                    <Heading size="small">
                      2. Delete what you don't need
                    </Heading>
                    <Text>
                      We've included some common UI to save you precious
                      prompts. Use the point and edit tool (at the bottom of the
                      prompt box) or describe which elements to delete
                    </Text>
                  </Stack>
                  <Stack space="space.200">
                    <Heading size="small">
                      3. Use a prompt recipe to add interaction
                    </Heading>
                    <Text>
                      Use our prompt{" "}
                      <a
                        href="https://hello.atlassian.net/wiki/spaces/MarketsAndTransformations/pages/5620706059/Prompt+recipes+for+vibe+coding+tools"
                        target="_blank"
                        style={{
                          color: token("color.link"),
                          textDecoration: "underline",
                        }}
                      >
                        recipes page
                      </a>{" "}
                      to copy and paste key interactions into your prototype
                      like Rovo Chat, Create Button and Search.
                    </Text>
                  </Stack>
                  <Stack space="space.200">
                    <Heading size="small">4. Replace main content</Heading>
                    <Text>
                      We've included some common UI to save you precious
                      prompts. Click the button below to get started:
                    </Text>
                  </Stack>
                </Stack>
              </Stack>
            </div>
          </Main>
        </PageLayoutRoot>
      </ThemeWrapper>
    </AppProvider>
  );
}
