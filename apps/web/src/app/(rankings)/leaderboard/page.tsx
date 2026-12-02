import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Squircle from "@/components/Squircle";
import LeaderboardVisibilityToggle from "@/components/LeaderboardVisibilityToggle";
import LeaderboardNumber from "@/components/LeaderboardNumber";
import LeaderboardRows from "@/components/LeaderboardRows";
import {
  LeaderboardPlayerLink,
  LeaderboardPlayerAvatar,
  leaderboardPlayerName,
} from "@/components/LeaderboardPlayer";
import { leaderboardApiUrl } from "@/lib/leaderboardApi";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "View all CrabCraft players ranked by award points.",
};

export default async function LeaderboardPage({ searchParams }: {
  searchParams: Promise<{ show_hidden?: string }>;
}) {
  const showHidden = (await searchParams).show_hidden === "true";
  let players: Array<{
    rank: number;
    uuid: string | null;
    hidden?: boolean;
    username: string | null;
    nickname: string | null;
    display_name: string;
    gold: number;
    silver: number;
    bronze: number;
    crown_score: number;
    minecraft_uuid: string | null;
    minecraft_username: string | null;
  }> = [];

  try {
    const res = await fetch(leaderboardApiUrl(`/awards/crowns${showHidden ? "?show_hidden=true" : ""}`), {
      next: { revalidate: 30 },
    });
    if (res.ok) {
      const data = await res.json();
      players = (data.leaderboard ?? []).map((p: any) => ({
        ...p,
        minecraft_uuid: p.uuid,
        minecraft_username: p.username,
        display_name: leaderboardPlayerName(p),
      }));
    }
  } catch {}

  const top3 = players.slice(0, 3);
  const podiumStyles = [
    {
      gradient: "from-[#F59E0B] to-[#FBBF24]",
      label: "1",
      textSize: "text-[120px]",
      imgH: "h-[250px]",
      avatarSize: 72,
      nameSize: "text-xl",
      ptsSize: "text-3xl",
      padding: "p-8",
      order: "order-first sm:order-none",
      mt: "",
    },
    {
      gradient: "from-[#9CA3AF] to-[#D1D5DB]",
      label: "2",
      textSize: "text-[100px]",
      imgH: "h-[200px]",
      avatarSize: 56,
      nameSize: "text-lg",
      ptsSize: "text-2xl",
      padding: "p-6",
      order: "",
      mt: "sm:mt-8",
    },
    {
      gradient: "from-[#B45309] to-[#D97706]",
      label: "3",
      textSize: "text-[100px]",
      imgH: "h-[200px]",
      avatarSize: 56,
      nameSize: "text-lg",
      ptsSize: "text-2xl",
      padding: "p-6",
      order: "",
      mt: "sm:mt-8",
    },
  ];

  const podiumOrder = [1, 0, 2];

  return (
    <>
        <div className="text-center mb-10">
          <p className="text-gray-600 dark:text-gray-400 animate-in">
            <LeaderboardNumber value={players.length} /> players ranked by award points
          </p>
          <div
            className="mt-3 flex gap-4 justify-center flex-wrap animate-in"
            style={{ animationDelay: "0.05s" }}
          >
            <Link
              href="/awards"
              className="text-sm font-bold text-orange-500 hover:text-orange-600 transition-colors"
            >
              Browse all awards &rarr;
            </Link>
          </div>
        </div>

        {top3.length > 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6 mb-10 max-w-7xl mx-auto">
            {podiumOrder.map((idx) => {
              const player = top3[idx];
              const style = podiumStyles[idx];
              return (
                <Squircle
                  cornerRadius={32}
                  key={`podium-${idx}`}
                  className={`${style.mt} ${style.order} ${player.hidden ? "" : "card-hover"} animate-in overflow-hidden bg-gradient-to-br ${style.gradient}`}
                  style={{ animationDelay: `${0.1 + idx * 0.05}s` }}
                >
                  <LeaderboardPlayerLink
                    player={player}
                    className={`block ${style.padding} relative cursor-pointer`}
                  >
                    <span
                      className={`hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${style.textSize} font-bold text-white/10 z-0 select-none pointer-events-none`}
                    >
                      {style.label}
                    </span>
                    {!player.hidden && player.uuid && (
                      <div className="absolute bottom-0 right-0 pointer-events-none z-0 hidden sm:block opacity-30">
                        <Image
                          src={`https://mc-api.io/render/full/${player.minecraft_uuid}`}
                          alt=""
                          width={140}
                          height={280}
                          className={`${style.imgH} w-auto`}
                        />
                      </div>
                    )}
                    <div className="relative z-10 flex flex-col items-start text-left gap-3">
                      <LeaderboardPlayerAvatar
                        player={player}
                        size={style.avatarSize}
                        imgClassName="rounded-lg"
                        className="bg-white/20 rounded-lg"
                      />
                      <div>
                        <p className={`font-bold text-white ${style.nameSize}`}>
                          {player.display_name}
                        </p>
                        <p
                          className={`font-mc text-white/90 ${style.ptsSize} mt-1`}
                        >
                          <LeaderboardNumber value={player.crown_score} /> pts
                        </p>
                        <div className="flex gap-3 mt-2 text-xs text-white/70">
                          <span>{player.gold} gold</span>
                          <span>{player.silver} silver</span>
                          <span>{player.bronze} bronze</span>
                        </div>
                      </div>
                    </div>
                  </LeaderboardPlayerLink>
                </Squircle>
              );
            })}
          </div>
        )}

        <div
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-2 px-1 relative z-30 max-w-6xl mx-auto"
        >
          <div className="group relative animate-in" style={{ animationDelay: "0.25s" }} tabIndex={0}>
            <span className="text-xs text-gray-400 dark:text-gray-500 cursor-pointer hover:text-orange-500 transition-colors">
              How is this calculated?
            </span>
            <div className="absolute left-0 top-full mt-2 w-72 p-3 bg-paper-2 dark:bg-[#2a221b] rounded-xl shadow-lg border border-gray-200 dark:border-[#3d3028] opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 z-50">
              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                Points are calculated by the amount of medals a player holds.
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mt-2">
                Medals are earned by placing{" "}
                <span className="text-yellow-500 font-bold">1st</span> (gold),{" "}
                <span className="text-gray-400 font-bold">2nd</span> (silver),
                or{" "}
                <span className="text-amber-600 font-bold">3rd</span> (bronze)
                in an award category.
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mt-2">
                A <span className="text-yellow-500 font-bold">gold</span> medal
                is worth <span className="font-bold">5</span> points, a{" "}
                <span className="text-gray-400 font-bold">silver</span> medal is
                worth <span className="font-bold">3</span> points and a{" "}
                <span className="text-amber-600 font-bold">bronze</span> medal
                is worth <span className="font-bold">1</span> point.
              </p>
              {showHidden && (
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mt-2">
                  Showing hidden players recalculates ranks, medals and points
                  for this view. Awarded medals stay unchanged.
                </p>
              )}
            </div>
          </div>
          <div className="ml-auto">
            <LeaderboardVisibilityToggle showHidden={showHidden} />
          </div>
        </div>

        <Squircle
          cornerRadius={32}
          className="bg-paper-2 shadow-sm overflow-hidden relative animate-in max-w-6xl mx-auto"
          style={{ animationDelay: "0.25s" }}
        >
          <div className="hidden sm:grid grid-cols-10 gap-2 px-6 py-3 bg-paper/80 dark:bg-paper-2/80 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-[#3d3028] relative z-10">
            <div className="col-span-1 text-center">Rank</div>
            <div className="col-span-5">Player</div>
            <div className="col-span-1 text-center">Pts</div>
            <div className="col-span-1 text-center">Gold</div>
            <div className="col-span-1 text-center">Silver</div>
            <div className="col-span-1 text-center">Bronze</div>
          </div>

          <LeaderboardRows rows={players.map((player, i) => ({
            id: player.uuid ?? `hidden-${i}`,
            content: (
            <LeaderboardPlayerLink
              player={player}
              className={`grid grid-cols-10 gap-2 px-6 py-3 items-center hover:bg-orange-50/60 dark:hover:bg-[#2a221b] transition-colors relative z-10 cursor-pointer ${
                i % 2 === 0
                  ? "bg-paper-2/80"
                  : "bg-paper/60 dark:bg-[#2a221b]/40"
              }`}
            >
              <div className="col-span-2 sm:col-span-1 flex items-center justify-center">
                <span
                  className={`text-sm font-bold ${
                    player.rank === 1
                      ? "text-yellow-500"
                      : player.rank === 2
                        ? "text-gray-400"
                        : player.rank === 3
                          ? "text-amber-600"
                          : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {player.rank}
                  {player.rank === 1
                    ? "st"
                    : player.rank === 2
                      ? "nd"
                      : player.rank === 3
                        ? "rd"
                        : "th"}
                </span>
              </div>
              <div className="col-span-5 flex items-center gap-3 min-w-0">
                <LeaderboardPlayerAvatar
                  player={player}
                  size={28}
                  imgClassName="rounded"
                  className="bg-gray-200 dark:bg-gray-700 rounded"
                />
                <span className="min-w-0 font-bold text-sm text-gray-700 dark:text-gray-300">
                  <span className={player.hidden ? "block" : "block truncate"}>{player.display_name}</span>
                </span>
              </div>
              <div className="col-span-3 sm:col-span-1 text-center">
                <span className="font-bold text-orange-500 text-sm">
                  {player.crown_score}
                </span>
              </div>
              <div className="hidden sm:block col-span-1 text-center text-sm text-yellow-600 font-bold">
                {player.gold}
              </div>
              <div className="hidden sm:block col-span-1 text-center text-sm text-gray-400 font-bold">
                {player.silver}
              </div>
              <div className="hidden sm:block col-span-1 text-center text-sm text-amber-700 font-bold">
                {player.bronze}
              </div>
            </LeaderboardPlayerLink>
            ),
          }))} />

          {players.length === 0 && (
            <div className="px-6 py-12 text-center text-gray-500 dark:text-gray-400 relative z-10">
              <p className="text-lg font-bold">The new season is starting soon</p>
              <p className="text-sm mt-1">
                Rankings will appear here once players start earning awards.
              </p>
            </div>
          )}
        </Squircle>
    </>
  );
}
