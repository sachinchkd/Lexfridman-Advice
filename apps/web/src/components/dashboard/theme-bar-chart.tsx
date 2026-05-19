"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { CountItem } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

export function ThemeBarChart({ data }: { data: CountItem[] }) {
  const setFilter = useExplorerStore((state) => state.setFilter);

  return (
    <div className="h-[340px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 70 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" angle={-30} textAnchor="end" interval={0} height={80} />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar
            dataKey="value"
            radius={[8, 8, 0, 0]}
            className="cursor-pointer"
            onClick={(item) => {
              if (item?.name) setFilter("theme", String(item.name));
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
