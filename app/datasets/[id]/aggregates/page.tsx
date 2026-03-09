"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { ScatterChart } from "@/components/scatter-chart";
import { HistogramChart } from "@/components/histogram-chart";
import { ParallelCoordChart } from "@/components/parallel-coord-chart";
import type { AggregateStat, ParameterInfo } from "@/lib/types";

interface AggResponse {
  stats: AggregateStat[];
  runs: Record<string, unknown>[];
  parameterCatalog: ParameterInfo[];
}

export default function AggregatesPage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery<AggResponse>({
    queryKey: ["aggregates", id],
    queryFn: () =>
      fetch(`/api/datasets/${id}/aggregates`).then((r) => r.json()),
  });

  const params = useMemo(
    () =>
      data?.parameterCatalog.filter((p) => p.group_name === "parameter") ?? [],
    [data],
  );
  const kpis = useMemo(
    () =>
      data?.parameterCatalog.filter((p) => p.group_name === "summary_kpi") ??
      [],
    [data],
  );

  const [scatterX, setScatterX] = useState("");
  const [scatterY, setScatterY] = useState("");

  // set defaults once data is loaded
  useMemo(() => {
    if (params.length > 0 && !scatterX) setScatterX(params[0].column_name);
    if (kpis.length > 0 && !scatterY) setScatterY(kpis[0].column_name);
  }, [params, kpis, scatterX, scatterY]);

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-64 animate-pulse rounded-xl bg-slate-100"
          />
        ))}
      </div>
    );
  }

  const paramStats = data.stats.filter((s) =>
    params.some((p) => p.column_name === s.column_name),
  );
  const kpiStats = data.stats.filter((s) =>
    kpis.some((p) => p.column_name === s.column_name),
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Aggregate Analysis</h1>
        <p className="text-sm text-slate-500">
          Distributions and correlations across all runs
        </p>
      </div>

      {/* parallel coordinate plot */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-800">
          Parallel Coordinates
        </h2>
        <ParallelCoordChart
          data={data.runs}
          stats={data.stats}
          parameterCatalog={data.parameterCatalog}
        />
      </section>

      {/* scatter plot section */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-800">
          Scatter Plot
        </h2>
        <div className="mb-4 flex flex-wrap items-end gap-4">
          <label className="block">
            <span className="mb-1 block text-xs text-slate-500">X axis</span>
            <select
              value={scatterX}
              onChange={(e) => setScatterX(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700"
            >
              {[...params, ...kpis].map((p) => (
                <option key={p.column_name} value={p.column_name}>
                  {p.column_name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-slate-500">Y axis</span>
            <select
              value={scatterY}
              onChange={(e) => setScatterY(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700"
            >
              {[...kpis, ...params].map((p) => (
                <option key={p.column_name} value={p.column_name}>
                  {p.column_name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {scatterX && scatterY && (
          <ScatterChart
            data={data.runs}
            xKey={scatterX}
            yKey={scatterY}
          />
        )}
      </section>

      {/* KPI distributions */}
      <section>
        <h2 className="mb-4 text-sm font-semibold text-slate-800">
          Output Distributions
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {kpiStats.map((s) => (
            <div
              key={s.column_name}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <HistogramChart stat={s} data={data.runs} />
              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>min {s.min_val.toFixed(2)}</span>
                <span>mean {s.mean_val.toFixed(2)}</span>
                <span>max {s.max_val.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* parameter distributions */}
      <section>
        <h2 className="mb-4 text-sm font-semibold text-slate-800">
          Parameter Distributions
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paramStats.map((s) => (
            <div
              key={s.column_name}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <HistogramChart stat={s} data={data.runs} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
