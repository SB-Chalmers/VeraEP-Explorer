"use client";

import type { Manifest, SummaryStats } from "@/lib/types";
import {
  Activity,
  Layers,
  Clock,
  Flame,
  Zap,
  CheckCircle2,
  AlertCircle,
  Timer,
} from "lucide-react";

interface Props {
  manifest: Manifest;
  summaryStats?: SummaryStats | null;
}

function fmt(v: number | null | undefined, decimals = 1): string {
  if (v == null) return "—";
  return v.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function StatsCards({ manifest, summaryStats }: Props) {
  const ss = summaryStats;
  const hasStats = ss != null;
  const successRate = hasStats && ss.total_runs > 0
    ? ((ss.ok_runs / ss.total_runs) * 100).toFixed(0)
    : null;

  return (
    <div className="space-y-3">
      {/* top row: simulation overview pills */}
      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1">
          <Activity className="h-3 w-3 text-blue-500" />
          <strong className="text-slate-700">{manifest.n_runs}</strong> runs
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1">
          <Layers className="h-3 w-3 text-blue-500" />
          <strong className="text-slate-700">{manifest.n_heated_zones}</strong> heated zones
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1">
          <Clock className="h-3 w-3 text-blue-500" />
          <strong className="text-slate-700">{manifest.n_calendar_hours.toLocaleString()}</strong> calendar hours
        </span>
        {hasStats && successRate && (
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${
            ss.error_runs === 0
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}>
            {ss.error_runs === 0
              ? <CheckCircle2 className="h-3 w-3" />
              : <AlertCircle className="h-3 w-3" />
            }
            <strong>{successRate}%</strong> success
            {ss.error_runs > 0 && <span>({ss.error_runs} failed)</span>}
          </span>
        )}
      </div>

      {/* KPI cards */}
      {hasStats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* mean annual heating */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-orange-50 p-2">
                <Flame className="h-4 w-4 text-orange-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Mean Annual Heating</p>
                <p className="text-lg font-semibold text-slate-900">
                  {fmt(ss.mean_annual_heating_gj)} <span className="text-sm font-normal text-slate-400">GJ</span>
                </p>
              </div>
            </div>
            <div className="mt-2 flex gap-4 text-xs text-slate-400">
              <span>min {fmt(ss.min_annual_heating_gj)}</span>
              <span>median {fmt(ss.median_annual_heating_gj)}</span>
              <span>max {fmt(ss.max_annual_heating_gj)}</span>
            </div>
          </div>

          {/* peak heating */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-red-50 p-2">
                <Zap className="h-4 w-4 text-red-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Peak Hour Heating</p>
                <p className="text-lg font-semibold text-slate-900">
                  {fmt(ss.max_peak_heating_kw)} <span className="text-sm font-normal text-slate-400">kW</span>
                </p>
              </div>
            </div>
            <div className="mt-2 text-xs text-slate-400">
              mean across runs: {fmt(ss.mean_peak_heating_kw)} kW
            </div>
          </div>

          {/* mean non-zero hours */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 p-2">
                <Timer className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Mean Active Hours</p>
                <p className="text-lg font-semibold text-slate-900">
                  {fmt(ss.mean_nonzero_hours, 0)} <span className="text-sm font-normal text-slate-400">hrs</span>
                </p>
              </div>
            </div>
            <div className="mt-2 text-xs text-slate-400">
              of {manifest.n_calendar_hours.toLocaleString()} total
              ({manifest.n_calendar_hours > 0
                ? ((((ss.mean_nonzero_hours ?? 0) / manifest.n_calendar_hours) * 100).toFixed(1))
                : 0}% active)
            </div>
          </div>

          {/* hourly sparsity */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2">
                <Activity className="h-4 w-4 text-blue-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Hourly Data Sparsity</p>
                <p className="text-lg font-semibold text-slate-900">
                  {(manifest.hourly_zero_fraction * 100).toFixed(1)}<span className="text-sm font-normal text-slate-400">%</span> zero
                </p>
              </div>
            </div>
            <div className="mt-2 text-xs text-slate-400">
              {manifest.n_sparse_rows.toLocaleString()} sparse rows stored
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
