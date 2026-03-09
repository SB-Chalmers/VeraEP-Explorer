import { NextRequest, NextResponse } from "next/server";
import { query, getDbPath } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; runId: string }> },
) {
  const { id, runId } = await params;
  const dbPath = getDbPath(id);
  const simId = parseInt(runId);

  if (isNaN(simId)) {
    return NextResponse.json({ error: "Invalid run ID" }, { status: 400 });
  }

  const zones = await query<Record<string, unknown>>(
    dbPath,
    "SELECT * FROM zone_catalog ORDER BY zone_id",
  );

  const calendar = await query<{ hour_index: number; datetime: string }>(
    dbPath,
    "SELECT hour_index, datetime FROM calendar ORDER BY hour_index",
  );

  const sparse = await query<{
    hour_index: number;
    zone_id: number;
    value: number;
  }>(
    dbPath,
    "SELECT hour_index, zone_id, value FROM hourly_sparse WHERE sim_id = ? ORDER BY hour_index, zone_id",
    [simId],
  );

  // build dense series
  const timestamps = calendar.map((c) => c.datetime.trim());
  const series: Record<string, number[]> = {};
  for (const z of zones) {
    series[String(z.zone_name)] = new Array(calendar.length).fill(0);
  }

  const zoneMap = new Map(zones.map((z) => [z.zone_id as number, String(z.zone_name)]));
  for (const row of sparse) {
    const zn = zoneMap.get(row.zone_id);
    if (zn && series[zn]) {
      series[zn][row.hour_index] = row.value;
    }
  }

  return NextResponse.json({ timestamps, series, zones });
}
