"use client";

import { useMemo } from "react";
import { EChart } from "./echart";
import type { EChartsOption } from "echarts";

interface Props {
  data: Record<string, unknown>[];
  xKey: string;
  yKey: string;
  title?: string;
}

export function ScatterChart({ data, xKey, yKey, title }: Props) {
  const option = useMemo<EChartsOption>(
    () => ({
      title: title ? { text: title, textStyle: { fontSize: 13, fontWeight: 500 } } : undefined,
      tooltip: {
        trigger: "item",
        formatter: (p: unknown) => {
          const pt = p as { data: number[]; dataIndex: number };
          const run = data[pt.dataIndex];
          return `sim_id: ${run.sim_id}<br/>${xKey}: ${pt.data[0]}<br/>${yKey}: ${pt.data[1]}`;
        },
      },
      xAxis: { name: xKey, nameLocation: "middle", nameGap: 28, type: "value" },
      yAxis: { name: yKey, nameLocation: "middle", nameGap: 45, type: "value" },
      series: [
        {
          type: "scatter",
          data: data.map((r) => [r[xKey] as number, r[yKey] as number]),
          symbolSize: 6,
          itemStyle: { color: "#3b82f6", opacity: 0.7 },
        },
      ],
      grid: { left: 60, right: 20, bottom: 50, top: title ? 40 : 20 },
    }),
    [data, xKey, yKey, title],
  );

  return <EChart option={option} className="h-72 w-full" />;
}
