import duckdb from "duckdb";
import path from "path";
import fs from "fs";

export const DATA_DIR = path.join(process.cwd(), "data");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

/* ---------- connection cache (survives HMR in dev) ---------- */

const g = globalThis as unknown as {
  _duckdbCache?: Map<string, duckdb.Database>;
};
if (!g._duckdbCache) g._duckdbCache = new Map();

function openDb(dbPath: string): Promise<duckdb.Database> {
  const cached = g._duckdbCache!.get(dbPath);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const db = new duckdb.Database(
      dbPath,
      { access_mode: "READ_ONLY" } as unknown as Record<string, string>,
      (err: duckdb.DuckDbError | null) => {
        if (err) return reject(err);
        g._duckdbCache!.set(dbPath, db);
        resolve(db);
      },
    );
  });
}

export function closeDb(dbPath: string): void {
  const db = g._duckdbCache?.get(dbPath);
  if (db) {
    db.close();
    g._duckdbCache!.delete(dbPath);
  }
}

/* ---------- query helper ---------- */

function convertBigInts(obj: unknown): unknown {
  if (typeof obj === "bigint") return Number(obj);
  if (Array.isArray(obj)) return obj.map(convertBigInts);
  if (obj !== null && typeof obj === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = convertBigInts(v);
    }
    return out;
  }
  return obj;
}

export async function query<T = Record<string, unknown>>(
  dbPath: string,
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const db = await openDb(dbPath);
  return new Promise((resolve, reject) => {
    const cb = (err: duckdb.DuckDbError | null, rows: duckdb.TableData) => {
      if (err) return reject(err);
      resolve(convertBigInts(rows ?? []) as T[]);
    };
    if (params.length > 0) {
      db.all(sql, ...(params as any[]), cb);
    } else {
      db.all(sql, cb);
    }
  });
}

/* ---------- path helpers ---------- */

export function getDbPath(datasetId: string): string {
  const sanitized = datasetId.replace(/[^a-zA-Z0-9_-]/g, "");
  return path.join(DATA_DIR, `${sanitized}.duckdb`);
}

/* ---------- dataset registry (simple JSON file) ---------- */

const REGISTRY_PATH = path.join(DATA_DIR, "datasets.json");

export interface DatasetEntry {
  id: string;
  name: string;
  uploadedAt: string;
  filePath: string;
}

export function loadRegistry(): DatasetEntry[] {
  if (!fs.existsSync(REGISTRY_PATH)) return [];
  return JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf-8"));
}

export function saveRegistry(entries: DatasetEntry[]): void {
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(entries, null, 2));
}
