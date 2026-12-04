import type { Metadata } from "next";
import Link from "next/link";
import PixelIcon from "@/components/PixelIcon";
import Squircle from "@/components/Squircle";
import { notFound } from "next/navigation";
import LeaderboardVisibilityToggle from "@/components/LeaderboardVisibilityToggle";
import LeaderboardNumber from "@/components/LeaderboardNumber";
import AwardLeaderboardRows from "@/components/AwardLeaderboardRows";
import { fetchAwardLeaderboard } from "@/lib/awardLeaderboard";

interface Props {
  params: Promise<{ key: string }>;
  searchParams: Promise<{ show_hidden?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  const data = await fetchAwardLeaderboard(key);
  const title = data?.award.title ?? key;
  return {
    title: `${title} Leaderboard`,
    description: `View the ${title} award leaderboard on CrabCraft.`,
  };
}

export default async function AwardLeaderboardPage({ params, searchParams }: Props) {
  const { key } = await params;
  const showHidden = (await searchParams).show_hidden === "true";
  const data = await fetchAwardLeaderboard(key, showHidden);

  if (!data) notFound();

  const { award: meta, leaderboard: entries, total } = data;

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-10 animate-in">
          <div className="flex items-center justify-center gap-3 mb-2">
            <PixelIcon
              src={meta.icon}
              size={48}
            />
            <h1 className="text-4xl lg:text-5xl font-bold text-orange-500 font-mc">
              {meta.title}
            </h1>
          </div>
          {meta.description && (
            <p className="text-gray-600 dark:text-gray-400">
              {meta.description}
            </p>
          )}
          <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
            <LeaderboardNumber value={total} /> {total === 1 ? "player" : "players"} ranked
          </p>
        </div>

        <div className="flex justify-end mb-2 px-1">
          <LeaderboardVisibilityToggle showHidden={showHidden} />
        </div>

        <Squircle
          cornerRadius={32}
          className="bg-paper-2 overflow-hidden animate-in"
          style={{ animationDelay: "0.25s" }}
        >
          {entries.length > 0 && (
              <div className="relative z-10 flex items-center gap-3 px-4 sm:gap-5 sm:px-6 py-3 text-[10px] sm:text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-[#3d3028]">
                <span className="w-9 sm:w-14 shrink-0">Rank</span>
                <span className="flex-1">Player</span>
                <span className="shrink-0">Value</span>
              </div>
          )}
          <AwardLeaderboardRows
            key={`${key}:${showHidden}`}
            awardId={meta.id}
            unit={meta.unit}
            showHidden={showHidden}
            initial={{ leaderboard: entries, total }}
          />

          {entries.length === 0 && (
            <div className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
              <p className="text-lg font-bold">No rankings available</p>
              <p className="text-sm mt-1">This award has no data yet</p>
            </div>
          )}
        </Squircle>

        <div
          className="mt-8 text-center animate-in"
          style={{ animationDelay: "0.35s" }}
        >
          <Link
            href={`/awards${showHidden ? "?show_hidden=true" : ""}`}
            className="text-sm text-gray-500 dark:text-gray-400 hover:text-orange-500 transition-colors"
          >
            &larr; Back to Awards
          </Link>
        </div>
      </div>
    </div>
  );
}
