/**
 * List of default feature flags to enable:
 */
export const defaultFeatureFlags = [
  // Enable the fix for portals in React 18 concurrent (should be defaulted, just no one's landed it)
  "platform_design_system_team_portal_logic_r18_fix",
  // Enable the new context (should be defaulted, just no one's landed it)
  "analytics-next-use-modern-context_jira",
  // Enable Design Language drops, visual refresh, etc.
  "platform-logo-rebrand",
  "platform-component-visual-refresh",
  "platform-default-typography-modernized",
];
