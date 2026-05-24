"use client";

import { CalendarDays, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Quote } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

function getDailyQuoteIndex(totalQuotes: number) {
  if (totalQuotes <= 0) return 0;

  const today = new Date();
  const dayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;

  return (
    dayKey.split("").reduce((sum, character) => sum + character.charCodeAt(0), 0) % totalQuotes
  );
}

export function QuoteOfTheDay({ quotes }: { quotes: Quote[] }) {
  const setFilter = useExplorerStore((state) => state.setFilter);

  if (quotes.length === 0) {
    return (
      <Card className="overflow-hidden border-primary/20 bg-primary/5">
        <CardHeader>
          <Badge className="w-fit" variant="secondary">
            Quote of the Day
          </Badge>
          <CardTitle>No daily quote available yet.</CardTitle>
          <CardDescription>Add quotes to the dataset to activate this section.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const quote = quotes[getDailyQuoteIndex(quotes.length)];

  return (
    <Card className="overflow-hidden border-primary/20 bg-primary/5 shadow-sm">
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="w-fit" variant="secondary">
            <CalendarDays className="mr-1.5 h-3.5 w-3.5" />
            Quote of the Day
          </Badge>
          <Badge className="w-fit" variant="outline">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            Lex Quotes daily pick
          </Badge>
        </div>

        <CardTitle className="text-2xl leading-relaxed md:text-3xl">
          “{quote.advice_quote}”
        </CardTitle>

        <CardDescription>
          A daily thought selected from your quote collection. Click its labels to explore related quotes.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge className="cursor-pointer" onClick={() => setFilter("theme", quote.theme)}>
            {quote.theme}
          </Badge>
          <Badge
            className="cursor-pointer"
            variant="secondary"
            onClick={() => setFilter("tone", quote.tone)}
          >
            {quote.tone}
          </Badge>
          <Badge
            className="cursor-pointer"
            variant="outline"
            onClick={() => setFilter("expert", quote.guest_experience_expert_field)}
          >
            {quote.guest_experience_expert_field}
          </Badge>
        </div>

        {quote.keywords.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {quote.keywords.slice(0, 6).map((keyword) => (
              <Badge
                key={keyword}
                className="cursor-pointer"
                variant="outline"
                onClick={() => setFilter("keyword", keyword)}
              >
                #{keyword}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
