"use client";

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useReactTable,
  getCoreRowModel,
  getExpandedRowModel,
  type ColumnDef,
  type SortingState,
  type ExpandedState,
  flexRender,
} from "@tanstack/react-table";
import Link from "next/link";
import { Run, RunsResponse, ParameterInfo } from "@/lib/types";
import { RunDetailInline } from "./run-detail-inline";
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronRightIcon,
} from "lucide-react";

interface Props {
  datasetId: string;
  parameterCatalog: ParameterInfo[];
}

export function RunsTable({ datasetId, parameterCatalog }: Props) {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(50);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "sim_id", desc: false },
  ]);
  const [expanded, setExpanded] = useState<ExpandedState>({});

  const sortBy = sorting[0]?.id ?? "sim_id";
  const sortOrder = sorting[0]?.desc ? "desc" : "asc";

  const { data, isLoading } = useQuery<RunsResponse>({
    queryKey: ["runs", datasetId, page, pageSize, sortBy, sortOrder],
    queryFn: () =>
      fetch(
        `/api/datasets/${datasetId}/runs?page=${page}&pageSize=${pageSize}&sortBy=${sortBy}&sortOrder=${sortOrder}`,
      ).then((r) => r.json()),
  });

  const columns = useMemo<ColumnDef<Run>[]>(() => {
    // show parameters and KPIs
    const paramCols = parameterCatalog
      .filter(
        (p) => p.group_name === "parameter" || p.group_name === "summary_kpi",
      )
      .map((p) => p.column_name);

    const visibleCols = ["sim_id", ...paramCols, "run_status"];

    const expandCol: ColumnDef<Run> = {
      id: "expand",
      header: "",
      size: 36,
      cell: ({ row }) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            row.toggleExpanded();
          }}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <ChevronRightIcon
            className={`h-4 w-4 transition-transform ${
              row.getIsExpanded() ? "rotate-90" : ""
            }`}
          />
        </button>
      ),
    };

    return [
      expandCol,
      ...visibleCols.map((col) => ({
      accessorKey: col,
      header: col,
      cell: ({ getValue, row }) => {
        const val = getValue();
        if (col === "sim_id") {
          return (
            <Link
              href={`/datasets/${datasetId}/runs/${val}`}
              className="font-medium text-blue-600 hover:underline"
            >
              {String(val)}
            </Link>
          );
        }
        if (col === "run_status") {
          const status = String(val);
          return (
            <span
              className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                status === "ok"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {status}
            </span>
          );
        }
        if (typeof val === "number") {
          return val % 1 === 0 ? val : val.toFixed(2);
        }
        return String(val ?? "");
      },
    } as ColumnDef<Run>)),
    ];
  }, [parameterCatalog, datasetId]);

  const table = useReactTable({
    data: data?.runs ?? [],
    columns,
    state: { sorting, expanded },
    onSortingChange: setSorting,
    onExpandedChange: setExpanded,
    getRowId: (row) => String(row.sim_id),
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    manualSorting: true,
    manualPagination: true,
    pageCount: data ? Math.ceil(data.total / pageSize) : 0,
  });

  const totalPages = data ? Math.ceil(data.total / pageSize) : 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-slate-100">
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    onClick={h.column.getToggleSortingHandler()}
                    className="cursor-pointer whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 hover:text-slate-900"
                  >
                    <span className="inline-flex items-center gap-1">
                      {flexRender(
                        h.column.columnDef.header,
                        h.getContext(),
                      )}
                      {{
                        asc: <ChevronUp className="h-3 w-3" />,
                        desc: <ChevronDown className="h-3 w-3" />,
                      }[h.column.getIsSorted() as string] ?? (
                        <ChevronsUpDown className="h-3 w-3 text-slate-300" />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    <td
                      colSpan={columns.length}
                      className="px-4 py-3"
                    >
                      <div className="h-4 animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              : table.getRowModel().rows.map((row) => (
                  <React.Fragment key={row.id}>
                    <tr
                      onClick={() => row.toggleExpanded()}
                      className={`cursor-pointer border-b border-slate-50 hover:bg-slate-50 ${
                        row.getIsExpanded() ? "bg-blue-50/50" : ""
                      }`}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          className="whitespace-nowrap px-4 py-2.5 text-slate-700"
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </td>
                      ))}
                    </tr>
                    {row.getIsExpanded() && (
                      <tr>
                        <td
                          colSpan={columns.length}
                          className="border-b border-blue-100 bg-blue-50/30 p-0"
                        >
                          <RunDetailInline
                            datasetId={datasetId}
                            runId={row.original.sim_id}
                          />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
          </tbody>
        </table>
      </div>

      {/* pagination */}
      <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
        <p className="text-xs text-slate-500">
          {data
            ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, data.total)} of ${data.total}`
            : "…"}
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 text-xs text-slate-500">
            {page} / {totalPages || 1}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
