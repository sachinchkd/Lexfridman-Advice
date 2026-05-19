"use client";

import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";

import type { SankeyEdge } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

export function SankeyChart({ data }: { data: SankeyEdge[] }) {
  const setFilter = useExplorerStore((state) => state.setFilter);
  const nodeNames = Array.from(new Set(data.flatMap((edge) => [edge.source, edge.target])));

  const option: EChartsOption = {
    tooltip: {
      trigger: "item",
      triggerOn: "mousemove",
    },
    series: [
      {
        type: "sankey",
        emphasis: { focus: "adjacency" },
        nodeAlign: "justify",
        draggable: true,
        layoutIterations: 32,
        data: nodeNames.map((name) => ({ name })),
        links: data,
        lineStyle: {
          curveness: 0.5,
          opacity: 0.35,
        },
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: 420 }}
      onEvents={{
        click: (params: { dataType?: string; name?: string; data?: { source?: string; target?: string } }) => {
          if (params.data?.target) setFilter("theme", params.data.target);
          else if (params.name) setFilter("expert", params.name);
        },
      }}
    />
  );
}
