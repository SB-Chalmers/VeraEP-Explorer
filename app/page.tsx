"use client";

import { useQuery } from "@tanstack/react-query";
import { UploadForm } from "@/components/upload-form";
import Link from "next/link";
import { Database, Clock, BarChart3 } from "lucide-react";

interface DatasetEntry {
  id: string;
  name: string;
  uploadedAt: string;
}

export default function HomePage() {
  const { data: datasets = [], isLoading } = useQuery<DatasetEntry[]>({
    queryKey: ["datasets"],
    queryFn: () => fetch("/api/datasets").then((r) => r.json()),
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          VeraEP Explorer
        </h1>
        <p className="mt-2 text-slate-500">
          Explore EnergyPlus simulation results from Vera
        </p>
      </div>

      <UploadForm />

      <div className="mt-12">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">
          Datasets
        </h2>
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : datasets.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-400">
            No datasets uploaded yet
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {datasets.map((ds) => (
              <Link
                key={ds.id}
                href={`/datasets/${ds.id}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <Database className="mt-0.5 h-5 w-5 text-blue-600" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900 group-hover:text-blue-700">
                      {ds.name}
                    </p>
                    <div className="mt-2 flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(ds.uploadedAt).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <BarChart3 className="h-3 w-3" />
                        Explore
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
