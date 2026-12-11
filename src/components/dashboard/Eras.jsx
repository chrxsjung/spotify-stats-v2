import { useMemo } from "react";
import Card from "../ui/Card";
import BarRow from "../ui/BarRow";
import { Skeleton } from "../ui/Skeleton";
import { EmptyState, ErrorState } from "../ui/States";
import { endpoints, useApi } from "@/lib/api";
import { decadeBreakdown, trackFacts } from "@/lib/stats";
import { formatDuration, formatPercent } from "@/lib/format";

function Fact({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums text-zinc-100">{value ?? "—"}</dd>
    </div>
  );
}

export default function Eras({ range }) {
  const { data, error, loading, reload } = useApi(endpoints.tracks(range));

  const { decades, facts } = useMemo(
    () => ({ decades: decadeBreakdown(data?.items), facts: trackFacts(data?.items) }),
    [data]
  );
  const max = Math.max(1, ...decades.map((d) => d.count));

  return (
    <Card title="Your eras" icon="calendar" subtitle="When your top tracks were released" className="h-full">
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-5">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-1.5 w-full" />
            </div>
          ))}
        </div>
      ) : !decades.length ? (
        <EmptyState icon="calendar" title="No release data" description="Spotify didn't return release dates." />
      ) : (
        <>
          <ol className="space-y-4">
            {decades.map((decade) => (
              <BarRow
                key={decade.decade}
                label={decade.label}
                value={formatPercent(decade.share)}
                fill={decade.count / max}
                highlight={decade.count === max}
              />
            ))}
          </ol>

          {facts && (
            <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-5">
              <Fact label="Avg. release" value={facts.averageYear} />
              <Fact label="Avg. length" value={formatDuration(facts.averageDurationMs)} />
              <Fact label="Explicit" value={formatPercent(facts.explicitShare)} />
            </dl>
          )}
        </>
      )}
    </Card>
  );
}
