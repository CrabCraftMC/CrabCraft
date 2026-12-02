import { initPostHog } from "./lib/posthog-client";
import { postHogConfig } from "./lib/posthog-config";

// Install the exception handlers before React starts hydrating.
if (postHogConfig) {
  const { token, host } = postHogConfig;
  initPostHog(token, host);
}
