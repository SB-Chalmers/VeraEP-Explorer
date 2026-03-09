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

  const [run] = await query(
    dbPath,
    `SELECT r.*, rs.annual_total_heating_j, rs.nonzero_hour_count,
            rs.nonzero_zone_observation_count, rs.peak_hour_total_heating_j,
            rs.peak_hour_index, rs.peak_datetime
     FROM runs r
     LEFT JOIN run_stats rs ON r.sim_id = rs.sim_id
     WHERE r.sim_id = ?`,
    [simId],
  );

  if (!run) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }

  const zones = await query(
    dbPath,
    "SELECT * FROM zone_catalog ORDER BY zone_id",
  );

  const parameterCatalog = await query(
    dbPath,
    "SELECT * FROM parameter_catalog ORDER BY group_name, column_name",
  );

  return NextResponse.json({ run, zones, parameterCatalog });
}
