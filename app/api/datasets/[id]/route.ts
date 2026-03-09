import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import { loadRegistry, query, getDbPath } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const registry = loadRegistry();
  const dataset = registry.find((d) => d.id === id);
  if (!dataset) {
    return NextResponse.json({ error: "Dataset not found" }, { status: 404 });
  }

  const dbPath = getDbPath(id);
  if (!fs.existsSync(dbPath)) {
    return NextResponse.json({ error: "Database file not found" }, { status: 404 });
  }

  const [manifest] = await query(
    dbPath,
    "SELECT schema_version, CAST(created_at_utc AS VARCHAR) as created_at_utc, export_mode, n_runs, n_heated_zones, n_calendar_hours, n_sparse_rows, hourly_zero_fraction, has_timing_data FROM manifest LIMIT 1",
  );

  const zones = await query(
    dbPath,
    "SELECT * FROM zone_catalog ORDER BY zone_id",
  );

  const parameterCatalog = await query(
    dbPath,
    "SELECT * FROM parameter_catalog ORDER BY group_name, column_name",
  );

  // compute summary stats across all runs
  let summaryStats = null;
  try {
    const [counts] = await query<{
      total_runs: number;
      ok_runs: number;
      error_runs: number;
    }>(
      dbPath,
      `SELECT
         COUNT(*) as total_runs,
         COUNT(*) FILTER (WHERE run_status = 'ok') as ok_runs,
         COUNT(*) FILTER (WHERE run_status != 'ok') as error_runs
       FROM runs`,
    );

    const [heating] = await query<{
      mean_annual: number | null;
      min_annual: number | null;
      max_annual: number | null;
      median_annual: number | null;
      mean_peak: number | null;
      max_peak: number | null;
      mean_nonzero: number | null;
    }>(
      dbPath,
      `SELECT
         AVG(annual_total_heating_j)    as mean_annual,
         MIN(annual_total_heating_j)    as min_annual,
         MAX(annual_total_heating_j)    as max_annual,
         MEDIAN(annual_total_heating_j) as median_annual,
         AVG(peak_hour_total_heating_j) as mean_peak,
         MAX(peak_hour_total_heating_j) as max_peak,
         AVG(nonzero_hour_count)        as mean_nonzero
       FROM run_stats`,
    );

    const toGJ = (v: number | null) => (v != null ? v / 1e9 : null);
    const toKW = (v: number | null) => (v != null ? v / 3600 / 1000 : null);

    summaryStats = {
      total_runs: counts.total_runs,
      ok_runs: counts.ok_runs,
      error_runs: counts.error_runs,
      mean_annual_heating_gj: toGJ(heating.mean_annual),
      min_annual_heating_gj: toGJ(heating.min_annual),
      max_annual_heating_gj: toGJ(heating.max_annual),
      median_annual_heating_gj: toGJ(heating.median_annual),
      mean_peak_heating_kw: toKW(heating.mean_peak),
      max_peak_heating_kw: toKW(heating.max_peak),
      mean_nonzero_hours: heating.mean_nonzero,
    };
  } catch {
    // run_stats table may not exist in some datasets
  }

  return NextResponse.json({ ...dataset, manifest, zones, parameterCatalog, summaryStats });
}
