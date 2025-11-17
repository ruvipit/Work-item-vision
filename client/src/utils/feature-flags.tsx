/* eslint-disable import/no-extraneous-dependencies */
import { setBooleanFeatureFlagResolver } from "@atlaskit/platform-feature-flags";

import { defaultFeatureFlags } from "../config/feature-flags";

/**
 * Update the feature flag resolver to resolve new feature flags (as well as root defined flags)
 * This accepts feature flags at runtime, but that may not be hooked up currently.
 */
export const resolveFeatureFlags = (featureFlags: string[] = []) => {
  const flags = [...featureFlags, ...defaultFeatureFlags];
  setBooleanFeatureFlagResolver((flagKey) => {
    return flags.includes(flagKey);
  });
};
