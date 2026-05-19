"use client";

import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";

import type { TreemapData } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

export function TreemapChart({ data }: { data: TreemapData }) {
  const setFilter = useExplorerStore((state) => state.setFilter);

  const option: EChartsOption = {
    tooltip: {
      formatter: "{b}: {c}",
    },
    series: [
      {
        type: "treemap",
        roam: false,
        nodeClick: false,
        breadcrumb: { show: false },
        label: { show: true, formatter: "{b}\n{c}" },
        data: data.children ?? [],
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: 340 }}
      onEvents={{
        click: (params: { name?: string }) => {
          if (params.name) setFilter("theme", params.name);
        },
      }}
    />
  );
}
