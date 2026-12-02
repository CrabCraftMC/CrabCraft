import "posthog-js/dist/exception-autocapture";
import posthog from "posthog-js/dist/module.no-external";

export function initPostHog(token: string, host: string) {
  posthog.init(token, {
    api_host: host,
    capture_exceptions: true,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    person_profiles: "never",
    persistence: "memory",
    save_campaign_params: false,
    save_referrer: false,
    property_denylist: ["$referrer", "$referring_domain"],
    before_send: (event) => {
      if (event?.event !== "$exception") return null;

      // Next.js sends a generic error to the browser for a Server Component failure.
      // The server hook reports the original exception.
      const message = event.properties.$exception_list?.[0]?.value;
      if (
        typeof message === "string" &&
        message.startsWith("An error occurred in the Server Components render. The specific message is omitted")
      ) {
        return null;
      }

      for (const key of Object.keys(event.properties)) {
        if (key.startsWith("$session_entry_")) delete event.properties[key];
      }
      event.properties.$current_url = window.location.origin + window.location.pathname;
      return event;
    },
  });
}
