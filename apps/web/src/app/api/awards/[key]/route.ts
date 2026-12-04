import { fetchAwardLeaderboard } from "@/lib/awardLeaderboard";

export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const query = new URL(request.url).searchParams;
  const offset = Number(query.get("offset") ?? 0);
  if (!Number.isInteger(offset) || offset < 0 || offset > 2_147_483_647) {
    return Response.json({ error: "Invalid offset" }, { status: 400 });
  }

  try {
    const data = await fetchAwardLeaderboard(key, query.get("show_hidden") === "true", offset);
    if (!data) return Response.json({ error: "Award not found" }, { status: 404 });
    return Response.json({ leaderboard: data.leaderboard, total: data.total });
  } catch {
    return Response.json({ error: "Could not load standings" }, { status: 502 });
  }
}
