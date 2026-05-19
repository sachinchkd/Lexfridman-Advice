"use client";

import { Scatter, ScatterChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ZAxis } from "recharts";

import type { QuoteMapPoint } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

export function QuoteMapChart({ data }: { data: QuoteMapPoint[] }) {
  const setFilter = useExplorerStore((state) => state.setFilter);
  const setSelectedQuoteId = useExplorerStore((state) => state.setSelectedQuoteId);

  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
          <XAxis type="number" dataKey="x" name="x" hide />
          <YAxis type="number" dataKey="y" name="y" hide />
          <ZAxis type="number" range={[80, 220]} />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const point = payload[0].payload as QuoteMapPoint;
              return (
                <div className="max-w-xs rounded-xl border bg-card p-3 text-sm shadow-sm">
                  <div className="font-semibold">{point.theme}</div>
                  <p className="mt-2 text-muted-foreground">{point.quote}</p>
                </div>
              );
            }}
          />
          <Scatter
            data={data}
            dataKey="id"
            className="cursor-pointer"
            onClick={(point) => {
              const item = point as QuoteMapPoint;
              if (item?.id !== undefined) {
                setFilter("theme", item.theme);
                setSelectedQuoteId(item.id);
              }
            }}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
