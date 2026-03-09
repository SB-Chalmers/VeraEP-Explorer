import { NextRequest, NextResponse } from "next/server";
import { query, getDbPath } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const dbPath = getDbPath(id);

  const paramCatalog = await query<{
    column_name: string;
    group_name: string;
    description: string;
  }>(dbPath, "SELECT column_name, group_name, description FROM parameter_catalog");

  const numericColumns = paramCatalog
    .filter((p) => p.group_name === "parameter" || p.group_name === "summary_kpi")
    .map((p) => p.column_name);

  // validate columns exist in runs table
  const validCols = await query<{ column_name: string }>(
    dbPath,
    "SELECT column_name FROM information_schema.columns WHERE table_name = 'runs' AND table_schema = 'main'",
  );
  const validSet = new Set(validCols.map((c) => c.column_name));
  const safeCols = numericColumns.filter((c) => validSet.has(c));

  if (safeCols.length === 0) {
    return NextResponse.json({ stats: [], runs: [], parameterCatalog: paramCatalog });
  }

  // compute per-column stats
  const statsQueries = safeCols.map(
    (col) =>
      `SELECT '${col}' as column_name,
              MIN("${col}") as min_val, MAX("${col}") as max_val,
              AVG("${col}") as mean_val, MEDIAN("${col}") as median_val,
              STDDEV("${col}") as stddev_val,
              PERCENTILE_CONT(0.05) WITHIN GROUP (ORDER BY "${col}") as p5,
              PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY "${col}") as p95
       FROM runs`,
  );

  const stats = await query(dbPath, statsQueries.join(" UNION ALL "));

  // return all runs with safe columns for scatter charts
  const runs = await query(
    dbPath,
    `SELECT sim_id, ${safeCols.map((c) => `"${c}"`).join(", ")} FROM runs ORDER BY sim_id`,
  );

  return NextResponse.json({ stats, runs, parameterCatalog: paramCatalog });
}
