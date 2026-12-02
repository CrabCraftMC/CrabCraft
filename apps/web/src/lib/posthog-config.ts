const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

function getPostHogConfig() {
  if (!token) return null;

  const url = URL.parse(host ?? "");
  if (url?.protocol !== "https:" || url.href !== `${url.origin}/`) {
    throw new Error("NEXT_PUBLIC_POSTHOG_HOST must be a credential-free HTTPS ingestion origin");
  }

  return { token, host: url.origin };
}

export const postHogConfig = getPostHogConfig();
