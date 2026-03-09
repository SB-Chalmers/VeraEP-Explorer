"use client";

import { useMemo, useState } from "react";
import { EChart } from "./echart";
import type { EChartsOption } from "echarts";
import type { AggregateStat, ParameterInfo } from "@/lib/types";

interface Props {
  data: Record<string, unknown>[];
  stats: AggregateStat[];
  parameterCatalog: ParameterInfo[];
}

const COLORS = [
  "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6366f1",
];

export function ParallelCoordChart({ data, stats, parameterCatalog }: Props) {
  const allAxes = useMemo(
    () => parameterCatalog.filter(
      (p) => p.group_name === "parameter" || p.group_name === "summary_kpi",
    ),
    [parameterCatalog],
  );

  const [selectedAxes, setSelectedAxes] = useState<Set<string>>(() => {
    // default: all parameters + first 2 KPIs
    const params = allAxes.filter((a) => a.group_name === "parameter").map((a) => a.column_name);
    const kpis = allAxes.filter((a) => a.group_name === "summary_kpi").map((a) => a.column_name);
    return new Set([...params, ...kpis.slice(0, 2)]);
  });

  const [colorBy, setColorBy] = useState<string>(() => {
    const firstKpi = allAxes.find((a) => a.group_name === "summary_kpi");
    return firstKpi?.column_name ?? allAxes[0]?.column_name ?? "";
  });

  const [hideInactive, setHideInactive] = useState(false);

  const toggleAxis = (col: string) => {
    setSelectedAxes((prev) => {
      const next = new Set(prev);
      if (next.has(col)) {
        if (next.size <= 2) return prev; // minimum 2 axes
        next.delete(col);
      } else {
        next.add(col);
      }
      return next;
    });
  };

  const activeAxes = useMemo(
    () => allAxes.filter((a) => selectedAxes.has(a.column_name)),
    [allAxes, selectedAxes],
  );

  const statsMap = useMemo(() => {
    const m = new Map<string, AggregateStat>();
    for (const s of stats) m.set(s.column_name, s);
    return m;
  }, [stats]);

  const option = useMemo<EChartsOption>(() => {
    const colorAxisIdx = activeAxes.findIndex((a) => a.column_name === colorBy);
    const colorStat = statsMap.get(colorBy);

    const parallelAxis = activeAxes.map((axis, i) => {
      const s = statsMap.get(axis.column_name);
      return {
        dim: i,
        name: axis.column_name,
        min: s ? s.min_val : undefined,
        max: s ? s.max_val : undefined,
        nameTextStyle: { fontSize: 10 },
        nameGap: 25,
        areaSelectStyle: {
          width: 20,
          borderWidth: 1,
          borderColor: "rgba(59,130,246,0.5)",
          color: "rgba(59,130,246,0.15)",
        },
      };
    });

    const seriesData = data.map((run) =>
      activeAxes.map((a) => (run[a.column_name] as number) ?? 0),
    );

    return {
      parallelAxis,
      parallel: {
        left: 60,
        right: 60,
        bottom: 40,
        top: 40,
        parallelAxisDefault: {
          nameLocation: "end",
          axisLabel: { fontSize: 9 },
        },
      },
      visualMap: colorStat && colorAxisIdx >= 0
        ? {
            show: true,
            min: colorStat.min_val,
            max: colorStat.max_val,
            dimension: colorAxisIdx,
            inRange: {
              color: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"],
            },
            orient: "horizontal",
            left: "center",
            bottom: 5,
            text: [`High ${colorBy}`, `Low`],
            textStyle: { fontSize: 10 },
            itemWidth: 12,
            itemHeight: 100,
          }
        : undefined,
      series: {
        type: "parallel",
        lineStyle: { width: 1, opacity: 0.08 },
        emphasis: { lineStyle: { width: 2.5, opacity: 1 } },
        inactiveOpacity: hideInactive ? 0 : 0.01,
        activeOpacity: 0.3,
        realtime: true,
        data: seriesData,
        smooth: false,
        progressive: 500,
      },
      tooltip: { show: false },
    };
  }, [activeAxes, data, statsMap, colorBy, hideInactive]);

  return (
    <div>
      {/* axis selector */}
      <div className="mb-4 flex flex-wrap items-start gap-4">
        <div className="flex-1">
          <span className="mb-2 block text-xs text-slate-500">Axes (min 2)</span>
          <div className="flex flex-wrap gap-1.5">
            {allAxes.map((a) => {
              const active = selectedAxes.has(a.column_name);
              const isParam = a.group_name === "parameter";
              return (
                <button
                  key={a.column_name}
                  onClick={() => toggleAxis(a.column_name)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? isParam
                        ? "border-blue-200 bg-blue-50 text-blue-700"
                        : "border-purple-200 bg-purple-50 text-purple-700"
                      : "border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600"
                  }`}
                >
                  {a.column_name}
                </button>
              );
            })}
          </div>
        </div>
        <label className="shrink-0">
          <span className="mb-1 block text-xs text-slate-500">Color by</span>
          <select
            value={colorBy}
            onChange={(e) => setColorBy(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700"
          >
            {activeAxes.map((a) => (
              <option key={a.column_name} value={a.column_name}>
                {a.column_name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex shrink-0 items-center gap-2 self-end pb-0.5">
          <input
            type="checkbox"
            checked={hideInactive}
            onChange={(e) => setHideInactive(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-xs text-slate-500">Hide unselected</span>
        </label>
      </div>

      <EChart option={option} className="h-96 w-full" />

      <p className="mt-2 text-xs text-slate-400">
        Click and drag vertically on any axis to brush-filter runs. Non-matching runs fade out. Click an axis to clear its filter.
      </p>
    </div>
  );
}
