"use client";

import { useQuery } from "@tanstack/react-query";
import { TimeseriesChart } from "./timeseries-chart";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { HourlySeries, ParameterInfo, Run } from "@/lib/types";

interface RunDetailResponse {
  run: Run;
  zones: { zone_id: number; zone_name: string; cluster: string }[];
  parameterCatalog: ParameterInfo[];
}

interface Props {
  datasetId: string;
  runId: number;
}

export function RunDetailInline({ datasetId, runId }: Props) {
  const { data: detail, isLoading: loadingDetail } =
    useQuery<RunDetailResponse>({
      queryKey: ["run-detail", datasetId, String(runId)],
      queryFn: () =>
        fetch(`/api/datasets/${datasetId}/runs/${runId}`).then((r) =>
          r.json(),
        ),
    });

  const { data: hourly, isLoading: loadingHourly } = useQuery<HourlySeries>({
    queryKey: ["run-hourly", datasetId, String(runId)],
    queryFn: () =>
      fetch(`/api/datasets/${datasetId}/runs/${runId}/hourly`).then((r) =>
        r.json(),
      ),
  });

  if (loadingDetail || !detail) {
    return (
      <div className="space-y-4 p-5">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-100" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-32 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-32 animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-72 animate-pulse rounded-lg bg-slate-100" />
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
    <div className="space-y-4 p-5">
      {/* header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-slate-800">
            Run #{run.sim_id}
          </h3>
          <span
            className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
              run.run_status === "ok"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {String(run.run_status)}
          </span>
        </div>
        <Link
          href={`/datasets/${datasetId}/runs/${runId}`}
          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
        >
          Full detail
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>

      {/* parameters + KPIs side by side */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* parameters */}
        <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Parameters
          </h4>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
            {paramCols.map((p) => (
              <div key={p.column_name} className="flex justify-between">
                <dt className="text-slate-500">{p.column_name}</dt>
                <dd className="font-medium text-slate-800">
                  {typeof run[p.column_name] === "number"
                    ? (run[p.column_name] as number).toFixed(2)
                    : String(run[p.column_name] ?? "—")}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* KPIs */}
        <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Summary KPIs
          </h4>
          <dl className="grid grid-cols-1 gap-y-1.5 text-sm">
            {kpiCols.map((p) => (
              <div key={p.column_name} className="flex justify-between">
                <dt className="text-slate-500">{p.column_name}</dt>
                <dd className="font-medium text-slate-800">
                  {typeof run[p.column_name] === "number"
                    ? (run[p.column_name] as number).toFixed(2)
                    : String(run[p.column_name] ?? "—")}
                </dd>
              </div>
            ))}
            {run.annual_total_heating_j != null && (
              <div className="flex justify-between border-t border-slate-200 pt-1.5">
                <dt className="text-slate-500">Annual total heating</dt>
                <dd className="font-medium text-slate-800">
                  {`${((run.annual_total_heating_j as number) / 1e9).toFixed(2)} GJ`}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* hourly chart */}
      <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4">
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Hourly Heating by Zone
        </h4>
        {loadingHourly || !hourly ? (
          <div className="h-72 animate-pulse rounded bg-slate-100" />
        ) : (
          <TimeseriesChart hourly={hourly} />
        )}
      </div>
    </div>
  );
}
