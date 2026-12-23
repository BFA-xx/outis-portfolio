import { NextResponse, type NextRequest } from "next/server";
import { getProject } from "@/lib/data";

// GET /api/status?slug=mintooor -> { up, ms, at }
// Only ever requests URLs from lib/data.ts, looked up by slug. A short CDN
// cache means a busy day here doesn't become traffic over there.
export async function GET(req: NextRequest) {
  const project = getProject(req.nextUrl.searchParams.get("slug") ?? "");
  if (!project?.pingable) return NextResponse.json({ error: "Unknown project" }, { status: 404 });

  const started = performance.now();
  let up = false;
  try {
    const res = await fetch(project.liveUrl, {
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
      headers: { "user-agent": "realoutis-status-check" },
    });
    up = res.ok;
    await res.body?.cancel();
  } catch { /* timed out or unreachable: that is the answer */ }

  return NextResponse.json(
    { up, ms: Math.round(performance.now() - started), at: Date.now() },
    { headers: { "cache-control": "public, max-age=0, s-maxage=20" } },
  );
}
