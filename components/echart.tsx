"use client";

import { useRef, useEffect } from "react";
import * as echarts from "echarts";

interface EChartProps {
  option: echarts.EChartsOption;
  className?: string;
}

export function EChart({ option, className = "w-full h-80" }: EChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const chart = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (!chart.current) {
      chart.current = echarts.init(ref.current);
    }
    chart.current.setOption(option, true);
  }, [option]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ob = new ResizeObserver(() => {
      if (chart.current && !chart.current.isDisposed()) {
        chart.current.resize();
      }
    });
    ob.observe(el);
    return () => {
      ob.disconnect();
      chart.current?.dispose();
      chart.current = null;
    };
  }, []);

  return <div ref={ref} className={className} />;
}
