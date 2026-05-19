"use client";

import { Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useExplorerStore } from "@/store/use-explorer-store";

export function FilterBar() {
  const { theme, expert, tone, keyword, q, setFilter, clearFilters } = useExplorerStore();

  const activeFilters = [
    ["Theme", theme],
    ["Expert", expert],
    ["Tone", tone],
    ["Keyword", keyword],
  ].filter(([, value]) => value);

  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search quotes, expert fields, themes, tones, or keywords..."
            value={q}
            onChange={(event) => setFilter("q", event.target.value)}
          />
        </div>
        <Button variant="outline" onClick={clearFilters}>
          <X className="mr-2 h-4 w-4" />
          Clear
        </Button>
      </div>

      {activeFilters.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map(([label, value]) => (
            <Badge key={`${label}-${value}`} variant="secondary">
              {label}: {value}
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Click a chart, keyword, map point, or network node to drill into the quotes behind it.
        </p>
      )}
    </div>
  );
}
