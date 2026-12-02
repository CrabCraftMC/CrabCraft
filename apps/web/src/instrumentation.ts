import type { Instrumentation } from "next";
import type { PostHog } from "posthog-node";
import { postHogConfig } from "./lib/posthog-config";

let posthog: PostHog | undefined;

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !postHogConfig) return;

  const { PostHog } = await import("posthog-node");
  posthog = new PostHog(postHogConfig.token, {
    host: postHogConfig.host,
    flushAt: 1,
  });
}

export const onRequestError: Instrumentation.onRequestError = (error, _request, context) => {
  posthog?.captureException(error, {
    properties: {
      route: context.routePath,
      route_type: context.routeType,
    },
  });
};
