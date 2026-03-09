"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { DatasetNav } from "@/components/dataset-nav";

interface DatasetInfo {
  id: string;
  name: string;
  manifest: Record<string, unknown>;
  zones: unknown[];
  parameterCatalog: unknown[];
}

export default function DatasetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { id } = useParams<{ id: string }>();

  const { data } = useQuery<DatasetInfo>({
    queryKey: ["dataset", id],
    queryFn: () => fetch(`/api/datasets/${id}`).then((r) => r.json()),
  });

  return (
    <div className="flex h-screen">
      <DatasetNav datasetId={id} datasetName={data?.name ?? "Loading…"} />
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
