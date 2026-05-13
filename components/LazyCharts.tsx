"use client";

import dynamic from "next/dynamic";

const ChartFallback = () => <div className="h-[280px] rounded-xl bg-white/[0.04]" aria-label="Loading chart" />;

export const LazyConsumptionChart = dynamic(() => import("./Charts").then((mod) => mod.ConsumptionChart), {
  ssr: false,
  loading: ChartFallback
});

export const LazyCategoryChart = dynamic(() => import("./Charts").then((mod) => mod.CategoryChart), {
  ssr: false,
  loading: ChartFallback
});
