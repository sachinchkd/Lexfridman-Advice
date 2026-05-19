"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { CountItem } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

export function ExpertBarChart({ data }: { data: CountItem[] }) {
  const setFilter = useExplorerStore((state) => state.setFilter);

  return (
    <div className="h-[340px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data.slice(0, 10)} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" allowDecimals={false} />
          <YAxis dataKey="name" type="category" width={180} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar
            dataKey="value"
            radius={[0, 8, 8, 0]}
            className="cursor-pointer"
            onClick={(item) => {
              if (item?.name) setFilter("expert", String(item.name));
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
