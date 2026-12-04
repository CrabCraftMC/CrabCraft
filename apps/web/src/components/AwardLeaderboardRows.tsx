"use client";

import { useEffect, useRef, useState } from "react";
import LeaderboardRows from "@/components/LeaderboardRows";
import {
  LeaderboardPlayerLink,
  LeaderboardPlayerAvatar,
  leaderboardPlayerName,
} from "@/components/LeaderboardPlayer";
import type { AwardLeaderboardPage } from "@/lib/awardLeaderboard";
import { formatValue } from "@/lib/formatValue";

export default function AwardLeaderboardRows({ awardId, unit, showHidden, initial }: {
  awardId: string;
  unit: string;
  showHidden: boolean;
  initial: AwardLeaderboardPage;
}) {
  const [data, setData] = useState(() => ({ ...initial, offset: initial.leaderboard.length }));
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [retry, setRetry] = useState(0);
  const sentinel = useRef<HTMLDivElement>(null);
  const { leaderboard: entries, offset, total } = data;
  const hasMore = offset < total;
  const awardUnits = { [awardId]: unit };

  useEffect(() => {
    if (!hasMore || !sentinel.current) return;
    const controller = new AbortController();
    let requested = false;

    async function loadMore() {
      setStatus("loading");
      const query = new URLSearchParams({ offset: String(offset) });
      if (showHidden) query.set("show_hidden", "true");

      try {
        const response = await fetch(`/api/awards/${encodeURIComponent(awardId)}?${query}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Could not load standings");
        const page: AwardLeaderboardPage = await response.json();
        if (controller.signal.aborted) return;

        setData((current) => {
          const knownPlayers = new Set(current.leaderboard.map((entry) => entry.uuid));
          // Scores can change between requests and move a player across the batch boundary.
          const extra = page.leaderboard.filter((entry) => !entry.uuid || !knownPlayers.has(entry.uuid));
          return {
            leaderboard: [...current.leaderboard, ...extra],
            offset: offset + page.leaderboard.length,
            total: page.leaderboard.length === 0 ? offset : page.total,
          };
        });
        setStatus("idle");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    const observer = new IntersectionObserver((observations) => {
      if (requested || controller.signal.aborted) return;
      if (!observations.some((entry) => entry.isIntersecting)) return;
      requested = true;
      observer.disconnect();
      void loadMore();
    }, { rootMargin: "0px 0px 250px" });
    observer.observe(sentinel.current);

    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [awardId, hasMore, offset, retry, showHidden]);

  return (
    <>
      <LeaderboardRows rows={entries.map((entry, i) => ({
        id: entry.uuid ?? `hidden-${i}`,
        content: (
          <LeaderboardPlayerLink
            player={entry}
            className={`flex items-center gap-3 px-4 sm:gap-5 sm:px-6 py-3 transition-colors hover:bg-orange-50/60 dark:hover:bg-[#2a221b] ${
              i % 2 === 0
                ? "bg-paper-2"
                : "bg-paper/60 dark:bg-[#2a221b]/40"
            }`}
          >
            <span
              className={`w-9 sm:w-14 text-sm font-bold shrink-0 ${
                entry.rank === 1
                  ? "text-yellow-500"
                  : entry.rank === 2
                    ? "text-gray-400"
                    : entry.rank === 3
                      ? "text-amber-600"
                      : "text-gray-400 dark:text-gray-500"
              }`}
            >
              {entry.rank}
              {entry.rank === 1
                ? "st"
                : entry.rank === 2
                  ? "nd"
                  : entry.rank === 3
                    ? "rd"
                    : "th"}
            </span>
            <LeaderboardPlayerAvatar
              player={entry}
              size={32}
              imgClassName="rounded"
            />
            <span className="flex-1 min-w-0 font-bold text-sm text-gray-800 dark:text-gray-200">
              <span className={entry.hidden ? "block" : "block truncate"}>{leaderboardPlayerName(entry)}</span>
            </span>
            <span className="text-sm font-bold text-gray-600 dark:text-gray-400 shrink-0">
              {formatValue(entry.score, awardId, awardUnits)}
            </span>
          </LeaderboardPlayerLink>
        ),
      }))} />
      {hasMore && (
        <div ref={sentinel} className="relative min-h-px text-center text-sm text-gray-500 dark:text-gray-400">
          {status === "loading" && <p className="py-3" role="status">Loading more players…</p>}
          {status === "error" && (
            <div className="py-3">
              <p role="status">Could not load more players.</p>
              <button
                type="button"
                className="mt-1 min-h-9 font-bold text-orange-600 hover:underline dark:text-orange-400"
                onClick={() => setRetry((attempt) => attempt + 1)}
              >
                Retry
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
