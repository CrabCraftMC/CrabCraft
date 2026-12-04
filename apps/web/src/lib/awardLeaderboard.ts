import { leaderboardApiUrl } from "@/lib/leaderboardApi";
import type { LeaderboardIdentity } from "@/components/LeaderboardPlayer";

export interface AwardLeaderboardEntry extends LeaderboardIdentity {
  rank: number;
  score: number;
  medal: number;
}

export interface AwardLeaderboardPage {
  leaderboard: AwardLeaderboardEntry[];
  total: number;
}

interface AwardLeaderboardResponse extends AwardLeaderboardPage {
  award: {
    id: string;
    title: string;
    description: string;
    unit: string;
    icon: string;
  };
}

export async function fetchAwardLeaderboard(
  key: string,
  showHidden = false,
  offset = 0,
): Promise<AwardLeaderboardResponse | null> {
  if (!/^[a-z0-9_]+$/.test(key) || key === "crowns") return null;

  const params = new URLSearchParams();
  if (showHidden) params.set("show_hidden", "true");
  if (offset > 0) params.set("offset", String(offset));
  const query = params.size ? `?${params}` : "";
  const res = await fetch(leaderboardApiUrl(`/awards/${key}${query}`), {
    next: { revalidate: 30 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return await res.json();
}
