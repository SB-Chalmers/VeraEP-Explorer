import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import fs from "fs/promises";
import { DATA_DIR, loadRegistry, saveRegistry, query, getDbPath } from "@/lib/db";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!file.name.endsWith(".duckdb")) {
    return NextResponse.json(
      { error: "File must be a .duckdb file" },
      { status: 400 },
    );
  }

  const id = randomUUID();
  const filePath = getDbPath(id);

  await fs.mkdir(DATA_DIR, { recursive: true });
  const bytes = await file.arrayBuffer();
  await fs.writeFile(filePath, Buffer.from(bytes));

  try {
    const tables = await query<{ table_name: string }>(
      filePath,
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'main' AND table_type = 'BASE TABLE'",
    );
    const tableNames = tables.map((t) => t.table_name);
    const required = [
      "runs",
      "manifest",
      "hourly_sparse",
      "calendar",
      "zone_catalog",
    ];
    const missing = required.filter((t) => !tableNames.includes(t));

    if (missing.length > 0) {
      await fs.unlink(filePath);
      return NextResponse.json(
        { error: `Missing required tables: ${missing.join(", ")}` },
        { status: 400 },
      );
    }

    const [manifest] = await query(
      filePath,
      "SELECT schema_version, CAST(created_at_utc AS VARCHAR) as created_at_utc, export_mode, n_runs, n_heated_zones, n_calendar_hours, n_sparse_rows, hourly_zero_fraction, has_timing_data FROM manifest LIMIT 1",
    );

    const registry = loadRegistry();
    const entry = {
      id,
      name: file.name.replace(".duckdb", ""),
      uploadedAt: new Date().toISOString(),
      filePath,
    };
    registry.push(entry);
    saveRegistry(registry);

    return NextResponse.json({ id, name: entry.name, manifest });
  } catch (err) {
    await fs.unlink(filePath).catch(() => {});
    return NextResponse.json(
      {
        error: `Invalid DuckDB file: ${err instanceof Error ? err.message : "unknown error"}`,
      },
      { status: 400 },
    );
  }
}
