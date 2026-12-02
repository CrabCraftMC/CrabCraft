import { postHogConfig } from "./lib/posthog-config";

if (postHogConfig) {
  const { token, host } = postHogConfig;
  void import("./lib/posthog-client").then(({ initPostHog }) => {
    initPostHog(token, host);
  });
}
