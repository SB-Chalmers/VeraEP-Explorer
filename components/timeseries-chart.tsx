"use client";

import { useMemo, useState } from "react";
import { EChart } from "./echart";
import type { EChartsOption } from "echarts";
import type { HourlySeries, Zone } from "@/lib/types";

interface Props {
  hourly: HourlySeries;
}

const COLORS = [
  "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6366f1",
];

export function TimeseriesChart({ hourly }: Props) {
  const zoneNames = Object.keys(hourly.series);
  const [visible, setVisible] = useState<Set<string>>(
    () => new Set(zoneNames),
  );

  const toggle = (name: string) => {
    setVisible((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const option = useMemo<EChartsOption>(() => {
    const series = zoneNames
      .filter((n) => visible.has(n))
      .map((name, i) => ({
        name,
        type: "line" as const,
        data: hourly.series[name],
        showSymbol: false,
        lineStyle: { width: 1.5 },
        itemStyle: { color: COLORS[i % COLORS.length] },
      }));

    return {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "cross" },
      },
      legend: { show: false },
      xAxis: {
        type: "category",
        data: hourly.timestamps,
        axisLabel: {
          formatter: (v: string) => {
            const parts = v.trim().split(/\s+/);
            return parts[0] || v;
          },
          interval: 719,
        },
        boundaryGap: false,
      },
      yAxis: {
        type: "value",
        name: "Heating (J)",
        axisLabel: {
          formatter: (v: number) =>
            v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v.toLocaleString(),
        },
      },
      dataZoom: [
        { type: "inside", xAxisIndex: 0 },
        { type: "slider", xAxisIndex: 0, height: 25, bottom: 8 },
      ],
      series,
      grid: { left: 70, right: 20, bottom: 55, top: 20 },
    };
  }, [hourly, visible, zoneNames]);

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {zoneNames.map((name, i) => {
          const zone = hourly.zones.find((z) => z.zone_name === name);
          const label = zone
            ? `${zone.zone_name} (${zone.cluster})`
            : name;
          const active = visible.has(name);
          return (
            <button
              key={name}
              onClick={() => toggle(name)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? "border-transparent text-white"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
              style={
                active
                  ? { backgroundColor: COLORS[i % COLORS.length] }
                  : undefined
              }
            >
              {label}
            </button>
          );
        })}
      </div>
      <EChart option={option} className="h-96 w-full" />
    </div>
  );
}
