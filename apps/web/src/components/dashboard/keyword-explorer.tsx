"use client";

import type { CountItem } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function KeywordExplorer({ data }: { data: CountItem[] }) {
  const setFilter = useExplorerStore((state) => state.setFilter);

  return (
    <div className="flex flex-wrap gap-2">
      {data.slice(0, 44).map((keyword) => (
        <Button
          key={keyword.name}
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => setFilter("keyword", keyword.name)}
        >
          {keyword.name}
          <Badge variant="secondary" className="ml-2">
            {keyword.value}
          </Badge>
        </Button>
      ))}
    </div>
  );
}
