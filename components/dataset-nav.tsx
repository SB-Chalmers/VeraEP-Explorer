"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Table2, BarChart3, Home } from "lucide-react";

interface Props {
  datasetId: string;
  datasetName: string;
}

const items = [
  { label: "Explore", icon: Table2, path: "" },
  { label: "Aggregates", icon: BarChart3, path: "/aggregates" },
];

export function DatasetNav({ datasetId, datasetName }: Props) {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-5 py-4">
        <Link
          href="/"
          className="mb-2 flex items-center gap-2 text-xs text-slate-400 hover:text-slate-600"
        >
          <Home className="h-3.5 w-3.5" />
          All datasets
        </Link>
        <h2 className="truncate text-sm font-semibold text-slate-800">
          {datasetName}
        </h2>
      </div>
      <nav className="flex flex-col gap-1 p-3">
        {items.map((item) => {
          const href = `/datasets/${datasetId}${item.path}`;
          const active =
            item.path === ""
              ? pathname === href
              : pathname.startsWith(href);
          return (
            <Link
              key={item.path}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition",
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
