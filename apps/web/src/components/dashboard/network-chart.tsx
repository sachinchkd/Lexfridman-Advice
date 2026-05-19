"use client";

import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";

import type { NetworkData } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

export function NetworkChart({ data }: { data: NetworkData }) {
  const setFilter = useExplorerStore((state) => state.setFilter);

  const option: EChartsOption = {
    tooltip: {},
    series: [
      {
        type: "graph",
        layout: "force",
        roam: true,
        label: { show: true, position: "right", fontSize: 10 },
        force: { repulsion: 180, edgeLength: 90 },
        data: data.nodes.map((node) => ({
          name: node.name,
          value: node.value,
          symbolSize: Math.max(12, Math.min(42, node.value * 8)),
          category: node.category,
        })),
        links: data.links,
        lineStyle: { opacity: 0.35, curveness: 0.2 },
        emphasis: { focus: "adjacency" },
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: 440 }}
      onEvents={{
        click: (params: { name?: string }) => {
          if (params.name) setFilter("q", params.name);
        },
      }}
    />
  );
}
