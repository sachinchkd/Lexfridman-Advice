"use client";

import { Sparkles, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Quote } from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

export function QuoteGrid({ quotes, total }: { quotes: Quote[]; total: number }) {
  const selectedQuoteId = useExplorerStore((state) => state.selectedQuoteId);
  const setSelectedQuoteId = useExplorerStore((state) => state.setSelectedQuoteId);

  const selectedQuote = quotes.find((quote) => quote.id === selectedQuoteId) ?? null;

  return (
    <>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Quote Explorer</h2>
          <p className="text-sm text-muted-foreground">
            Showing {quotes.length} of {total} matching quotes.
          </p>
        </div>
      </div>

      {quotes.length === 0 ? (
        <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">
          No quotes match the current filters.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {quotes.map((quote) => (
            <QuoteCard key={quote.id} quote={quote} />
          ))}
        </div>
      )}

      {selectedQuote ? <QuoteModal quote={selectedQuote} onClose={() => setSelectedQuoteId(null)} /> : null}
    </>
  );
}

function QuoteCard({ quote }: { quote: Quote }) {
  const setFilter = useExplorerStore((state) => state.setFilter);
  const setSelectedQuoteId = useExplorerStore((state) => state.setSelectedQuoteId);

  return (
    <Card className="group flex h-full flex-col transition hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge onClick={() => setFilter("theme", quote.theme)} className="cursor-pointer">
            {quote.theme}
          </Badge>
          <Badge
            variant="secondary"
            onClick={() => setFilter("tone", quote.tone)}
            className="cursor-pointer"
          >
            {quote.tone}
          </Badge>
        </div>
        <blockquote className="line-clamp-5 text-lg font-semibold leading-relaxed">
          “{quote.advice_quote}”
        </blockquote>
      </CardHeader>
      <CardContent className="mt-auto space-y-4">
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <UserRound className="mt-0.5 h-4 w-4 shrink-0" />
          <button
            className="text-left hover:text-foreground"
            onClick={() => setFilter("expert", quote.guest_experience_expert_field)}
          >
            {quote.guest_experience_expert_field}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {quote.keywords.map((keyword) => (
            <Badge
              key={keyword}
              variant="outline"
              className="cursor-pointer"
              onClick={() => setFilter("keyword", keyword)}
            >
              {keyword}
            </Badge>
          ))}
        </div>

        <Button variant="outline" className="w-full" onClick={() => setSelectedQuoteId(quote.id)}>
          <Sparkles className="mr-2 h-4 w-4" />
          Open quote details
        </Button>
      </CardContent>
    </Card>
  );
}

function QuoteModal({ quote, onClose }: { quote: Quote; onClose: () => void }) {
  const setFilter = useExplorerStore((state) => state.setFilter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Badge>{quote.theme}</Badge>
            <Badge variant="secondary" className="ml-2">
              {quote.tone}
            </Badge>
          </div>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>

        <blockquote className="mt-6 text-2xl font-bold leading-relaxed">“{quote.advice_quote}”</blockquote>

        <div className="mt-6 rounded-2xl bg-muted p-4">
          <p className="text-sm font-medium">Guest experience / expert field</p>
          <p className="mt-1 text-muted-foreground">{quote.guest_experience_expert_field}</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Info label="Theme" value={quote.theme} />
          <Info label="Tone" value={quote.tone} />
          <Info label="Length" value={`${quote.quote_length} words`} />
        </div>

        <div className="mt-6">
          <p className="mb-2 text-sm font-medium">Keywords</p>
          <div className="flex flex-wrap gap-2">
            {quote.keywords.map((keyword) => (
              <Badge
                key={keyword}
                variant="outline"
                className="cursor-pointer"
                onClick={() => {
                  setFilter("keyword", keyword);
                  onClose();
                }}
              >
                {keyword}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
