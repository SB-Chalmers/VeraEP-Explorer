import { NextRequest, NextResponse } from "next/server";
import { query, getDbPath } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const dbPath = getDbPath(id);
  const sp = request.nextUrl.searchParams;

  const page = Math.max(1, parseInt(sp.get("page") ?? "1"));
  const pageSize = Math.min(Math.max(1, parseInt(sp.get("pageSize") ?? "50")), 200);
  const sortBy = sp.get("sortBy") ?? "sim_id";
  const sortOrder = sp.get("sortOrder") === "desc" ? "DESC" : "ASC";

  // validate sort column against actual table columns
  const cols = await query<{ column_name: string }>(
    dbPath,
    "SELECT column_name FROM information_schema.columns WHERE table_name = 'runs' AND table_schema = 'main'",
  );
  const runsCols = new Set(cols.map((c) => c.column_name));
  // also allow run_stats columns
  const statsCols = await query<{ column_name: string }>(
    dbPath,
    "SELECT column_name FROM information_schema.columns WHERE table_name = 'run_stats' AND table_schema = 'main'",
  );
  const statsColNames = new Set(statsCols.map((c) => c.column_name));

  const isRunsCol = runsCols.has(sortBy);
  const isStatsCol = statsColNames.has(sortBy);
  const safeSortBy = isRunsCol || isStatsCol ? sortBy : "sim_id";
  const sortPrefix = isStatsCol && !isRunsCol ? "rs" : "r";
  const offset = (page - 1) * pageSize;

  const [{ total }] = await query<{ total: number }>(
    dbPath,
    "SELECT COUNT(*) AS total FROM runs",
  );

  const runs = await query(
    dbPath,
    `SELECT r.*, rs.annual_total_heating_j, rs.nonzero_hour_count,
            rs.peak_hour_total_heating_j, rs.peak_datetime
     FROM runs r
     LEFT JOIN run_stats rs ON r.sim_id = rs.sim_id
     ORDER BY ${sortPrefix}."${safeSortBy}" ${sortOrder}
     LIMIT ? OFFSET ?`,
    [pageSize, offset],
  );

  return NextResponse.json({ runs, total, page, pageSize });
}
