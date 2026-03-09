"use client";

import { useMemo } from "react";
import { EChart } from "./echart";
import type { EChartsOption } from "echarts";
import type { AggregateStat } from "@/lib/types";

interface Props {
  stat: AggregateStat;
  data: Record<string, unknown>[];
  bins?: number;
}

export function HistogramChart({ stat, data, bins = 20 }: Props) {
  const option = useMemo<EChartsOption>(() => {
    const col = stat.column_name;
    const values = data.map((r) => r[col] as number).filter((v) => v != null);
    const min = stat.min_val;
    const max = stat.max_val;
    const binWidth = max === min ? 1 : (max - min) / bins;

    const counts = new Array(bins).fill(0);
    for (const v of values) {
      const idx = Math.min(Math.floor((v - min) / binWidth), bins - 1);
      counts[idx]++;
    }

    const labels = counts.map(
      (_, i) => `${(min + i * binWidth).toFixed(2)}`,
    );

    return {
      title: { text: col, textStyle: { fontSize: 13, fontWeight: 500 } },
      tooltip: { trigger: "axis" },
      xAxis: {
        type: "category",
        data: labels,
        axisLabel: { rotate: 45, fontSize: 10 },
      },
      yAxis: { type: "value", name: "count" },
      series: [
        {
          type: "bar",
          data: counts,
          itemStyle: { color: "#3b82f6", borderRadius: [3, 3, 0, 0] },
          barMaxWidth: 30,
        },
      ],
      grid: { left: 50, right: 20, bottom: 60, top: 40 },
    };
  }, [stat, data, bins]);

  return <EChart option={option} className="h-64 w-full" />;
}
