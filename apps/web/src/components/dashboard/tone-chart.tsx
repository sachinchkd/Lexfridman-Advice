"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import type { CountItem } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

export function ToneChart({ data }: { data: CountItem[] }) {
  const setFilter = useExplorerStore((state) => state.setFilter);

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip />
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={110}
            paddingAngle={3}
            onClick={(item) => {
              if (item?.name) setFilter("tone", String(item.name));
            }}
            className="cursor-pointer"
          >
            {data.map((item) => (
              <Cell key={item.name} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
