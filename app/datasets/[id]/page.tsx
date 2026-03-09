"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { StatsCards } from "@/components/stats-cards";
import { RunsTable } from "@/components/runs-table";
import type { Manifest, ParameterInfo, SummaryStats } from "@/lib/types";

interface DatasetInfo {
  manifest: Manifest;
  parameterCatalog: ParameterInfo[];
  summaryStats: SummaryStats | null;
}

export default function ExplorePage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery<DatasetInfo>({
    queryKey: ["dataset", id],
    queryFn: () => fetch(`/api/datasets/${id}`).then((r) => r.json()),
  });

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Explore Runs</h1>
        <p className="text-sm text-slate-500">
          Browse, sort and drill into simulation results
        </p>
      </div>
      <StatsCards manifest={data.manifest} summaryStats={data.summaryStats} />
      <RunsTable datasetId={id} parameterCatalog={data.parameterCatalog} />
    </div>
  );
}
