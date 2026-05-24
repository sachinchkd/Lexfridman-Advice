"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, type ReactNode } from "react";
import { Activity, Database, Gauge, Network, Search, Tags } from "lucide-react";

import { ExpertBarChart } from "@/components/dashboard/expert-bar-chart";
import { FilterBar } from "@/components/dashboard/filter-bar";
import { KeywordExplorer } from "@/components/dashboard/keyword-explorer";
import { MetricCard } from "@/components/dashboard/metric-card";
import { NetworkChart } from "@/components/dashboard/network-chart";
import { QuoteGrid } from "@/components/dashboard/quote-grid";
import { QuoteOfTheDay } from "@/components/dashboard/quote-of-the-day";
import { QuoteMapChart } from "@/components/dashboard/quote-map-chart";
import { SankeyChart } from "@/components/dashboard/sankey-chart";
import { ThemeBarChart } from "@/components/dashboard/theme-bar-chart";
import { ToneChart } from "@/components/dashboard/tone-chart";
import { TreemapChart } from "@/components/dashboard/treemap-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getExperts,
  getKeywords,
  getNetwork,
  getOverview,
  getQuoteMap,
  getQuotes,
  getSankeyEdges,
  getThemes,
  getTones,
  getTreemap,
} from "@/lib/api";
import { useExplorerStore } from "@/store/use-explorer-store";

export default function HomePage() {
  const { theme, expert, tone, keyword, q } = useExplorerStore();

  const overview = useQuery({ queryKey: ["overview"], queryFn: getOverview });
  const themes = useQuery({ queryKey: ["themes"], queryFn: getThemes });
  const tones = useQuery({ queryKey: ["tones"], queryFn: getTones });
  const experts = useQuery({ queryKey: ["experts"], queryFn: getExperts });
  const keywords = useQuery({ queryKey: ["keywords"], queryFn: getKeywords });
  const treemap = useQuery({ queryKey: ["treemap"], queryFn: getTreemap });
  const sankey = useQuery({ queryKey: ["sankey"], queryFn: getSankeyEdges });
  const quoteMap = useQuery({ queryKey: ["quote-map"], queryFn: getQuoteMap });
  const network = useQuery({ queryKey: ["network"], queryFn: getNetwork });
  const quoteOfTheDay = useQuery({
    queryKey: ["quote-of-the-day"],
    queryFn: () => getQuotes({ limit: 100 }),
  });
  const quotes = useQuery({
    queryKey: ["quotes", { theme, expert, tone, keyword, q }],
    queryFn: () => getQuotes({ theme, expert, tone, keyword, q, limit: 60 }),
  });

  const previousDrilldownFilters = useRef({ theme, expert, tone, keyword });

  useEffect(() => {
    const previous = previousDrilldownFilters.current;
    const changed =
      previous.theme !== theme ||
      previous.expert !== expert ||
      previous.tone !== tone ||
      previous.keyword !== keyword;

    previousDrilldownFilters.current = { theme, expert, tone, keyword };

    if (!changed) return;

    window.requestAnimationFrame(() => {
      document.getElementById("quotes")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, [theme, expert, tone, keyword]);

  return (
    <main className="quote-gradient min-h-screen px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <Hero />

        {quoteOfTheDay.data ? (
          <QuoteOfTheDay quotes={quoteOfTheDay.data.items} />
        ) : (
          <Skeleton className="h-72 rounded-2xl" />
        )}

        {overview.data ? (
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <MetricCard title="Quotes" value={overview.data.total_quotes} subtitle="Cleaned records" />
            <MetricCard title="Themes" value={overview.data.total_themes} subtitle="Auto-labeled groups" />
            <MetricCard title="Expert Fields" value={overview.data.total_expert_fields} subtitle="Guest categories" />
            <MetricCard title="Keywords" value={overview.data.total_keywords} subtitle="Extracted terms" />
            <MetricCard title="Avg Length" value={overview.data.average_quote_length} subtitle="Words per quote" />
          </section>
        ) : (
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-2xl" />
            ))}
          </section>
        )}

        <FilterBar />

        <section className="grid gap-6 xl:grid-cols-2">
          <DashboardCard title="Quote Themes" description="Click a bar to filter and reveal the exact quotes behind that theme." icon={<Tags className="h-5 w-5" />}>
            {themes.data ? <ThemeBarChart data={themes.data} /> : <Skeleton className="h-[340px]" />}
          </DashboardCard>

          <DashboardCard title="Top Expert Fields" description="Click a bar to filter quotes by guest background." icon={<Database className="h-5 w-5" />}>
            {experts.data ? <ExpertBarChart data={experts.data} /> : <Skeleton className="h-[340px]" />}
          </DashboardCard>
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <DashboardCard title="Tone Distribution" description="Click a slice to reveal quotes with that tone." icon={<Activity className="h-5 w-5" />}>
            {tones.data ? <ToneChart data={tones.data} /> : <Skeleton className="h-[300px]" />}
          </DashboardCard>

          <DashboardCard title="Theme Treemap" description="Click a block to filter quotes in that topic." icon={<Gauge className="h-5 w-5" />} className="xl:col-span-2">
            {treemap.data ? <TreemapChart data={treemap.data} /> : <Skeleton className="h-[340px]" />}
          </DashboardCard>
        </section>

        <DashboardCard title="Keyword Explorer" description="Click any keyword to reveal matching quotes." icon={<Search className="h-5 w-5" />}>
          {keywords.data ? <KeywordExplorer data={keywords.data} /> : <Skeleton className="h-32" />}
        </DashboardCard>

        <DashboardCard title="Expert Field → Theme Sankey" description="Click a node or flow to filter the connected quotes." icon={<Network className="h-5 w-5" />}>
          {sankey.data ? <SankeyChart data={sankey.data} /> : <Skeleton className="h-[420px]" />}
        </DashboardCard>

        <section className="grid gap-6 xl:grid-cols-2">
          <DashboardCard title="Quote Map" description="Each dot is a quote. Nearby dots belong to related theme neighborhoods." icon={<Gauge className="h-5 w-5" />}>
            {quoteMap.data ? <QuoteMapChart data={quoteMap.data} /> : <Skeleton className="h-[380px]" />}
          </DashboardCard>

          <DashboardCard title="Relationship Network" description="Explore experts, themes, and keywords as connected nodes." icon={<Network className="h-5 w-5" />}>
            {network.data ? <NetworkChart data={network.data} /> : <Skeleton className="h-[440px]" />}
          </DashboardCard>
        </section>

        <section id="quotes" className="scroll-mt-8 space-y-4">
          {quotes.data ? (
            <QuoteGrid quotes={quotes.data.items} total={quotes.data.total} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-72 rounded-2xl" />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Hero() {
  return (
    <section className="overflow-hidden rounded-3xl border bg-card/90 p-8 shadow-sm backdrop-blur">
      <div className="max-w-3xl">
        <Badge variant="secondary">Modern data product starter</Badge>
        <h1 className="mt-5 text-4xl font-black tracking-tight md:text-6xl">Lex Quotes</h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          Explore a living quote dashboard with daily inspiration, interactive charts, and filtered
          quote discovery behind every insight.
        </p>
      </div>
    </section>
  );
}

function DashboardCard({
  title,
  description,
  icon,
  children,
  className,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-primary/10 p-2 text-primary">{icon}</div>
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription className="mt-1">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
