"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { TimeseriesChart } from "@/components/timeseries-chart";
import { ArrowLeft } from "lucide-react";
import type { HourlySeries, ParameterInfo, Run } from "@/lib/types";

interface RunDetailResponse {
  run: Run;
  zones: { zone_id: number; zone_name: string; cluster: string }[];
  parameterCatalog: ParameterInfo[];
}

export default function RunDetailPage() {
  const { id, runId } = useParams<{ id: string; runId: string }>();

  const { data: detail, isLoading: loadingDetail } =
    useQuery<RunDetailResponse>({
      queryKey: ["run-detail", id, runId],
      queryFn: () =>
        fetch(`/api/datasets/${id}/runs/${runId}`).then((r) => r.json()),
    });

  const { data: hourly, isLoading: loadingHourly } = useQuery<HourlySeries>({
    queryKey: ["run-hourly", id, runId],
    queryFn: () =>
      fetch(`/api/datasets/${id}/runs/${runId}/hourly`).then((r) => r.json()),
  });

  if (loadingDetail || !detail) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-100" />
        <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-96 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  const run = detail.run;
  const paramCols =
    detail.parameterCatalog?.filter((p) => p.group_name === "parameter") ?? [];
  const kpiCols =
    detail.parameterCatalog?.filter((p) => p.group_name === "summary_kpi") ??
    [];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/datasets/${id}`}
          className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to runs
        </Link>
        <h1 className="text-xl font-bold text-slate-900">
          Run #{run.sim_id}
        </h1>
        <span
          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
            run.run_status === "ok"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {String(run.run_status)}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* parameters card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-800">
            Parameters
          </h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {paramCols.map((p) => (
              <div key={p.column_name} className="flex justify-between">
                <dt className="text-slate-500">{p.column_name}</dt>
                <dd className="font-medium text-slate-900">
                  {typeof run[p.column_name] === "number"
                    ? (run[p.column_name] as number).toFixed(2)
                    : String(run[p.column_name] ?? "—")}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* KPIs card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-800">
            Summary KPIs
          </h2>
          <dl className="grid grid-cols-1 gap-y-2 text-sm">
            {kpiCols.map((p) => (
              <div key={p.column_name} className="flex justify-between">
                <dt className="text-slate-500">{p.column_name}</dt>
                <dd className="font-medium text-slate-900">
                  {typeof run[p.column_name] === "number"
                    ? (run[p.column_name] as number).toFixed(2)
                    : String(run[p.column_name] ?? "—")}
                </dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-slate-100 pt-2">
              <dt className="text-slate-500">Annual total heating</dt>
              <dd className="font-medium text-slate-900">
                {run.annual_total_heating_j != null
                  ? `${((run.annual_total_heating_j as number) / 1e9).toFixed(2)} GJ`
                  : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Non-zero hours</dt>
              <dd className="font-medium text-slate-900">
                {run.nonzero_hour_count != null
                  ? String(run.nonzero_hour_count)
                  : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Peak heating hour</dt>
              <dd className="font-medium text-slate-900">
                {run.peak_datetime
                  ? String(run.peak_datetime).trim()
                  : "—"}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* hourly chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-800">
          Hourly Heating by Zone
        </h2>
        {loadingHourly || !hourly ? (
          <div className="h-96 animate-pulse rounded bg-slate-100" />
        ) : (
          <TimeseriesChart hourly={hourly} />
        )}
      </div>
    </div>
  );
}
