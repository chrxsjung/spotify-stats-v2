import { useMemo } from "react";
import Card from "../ui/Card";
import MediaRow from "../ui/MediaRow";
import { SkeletonRows } from "../ui/Skeleton";
import { ErrorState } from "../ui/States";
import { Icon } from "../ui/icons";
import { endpoints, useApi } from "@/lib/api";
import { fallingArtists, risingArtists } from "@/lib/stats";

const tones = {
  up: "bg-spotify/15 text-spotify",
  down: "bg-rose-400/10 text-rose-300",
};

function Badge({ tone, icon, children }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${tones[tone]}`}
    >
      {icon && <Icon name={icon} className="size-3" />}
      {children}
    </span>
  );
}

function RisingBadge({ change }) {
  if (change === null) return <Badge tone="up">New this month</Badge>;
  return (
    <Badge tone="up" icon="arrowUp">
      Up {change} spots
    </Badge>
  );
}

function FallingBadge({ change }) {
  if (change === null) return <Badge tone="down">Gone quiet</Badge>;
  return (
    <Badge tone="down" icon="arrowDown">
      Down {change} spots
    </Badge>
  );
}

function Section({ title, description, entries, empty, renderRow }) {
  return (
    <div className="min-w-0">
      <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
      <p className="mt-0.5 text-xs text-zinc-500">{description}</p>
      {entries.length ? (
        <ol className="mt-3 space-y-0.5">{entries.map(renderRow)}</ol>
      ) : (
        <p className="mt-3 rounded-lg bg-white/[0.03] px-3 py-4 text-sm text-zinc-500">{empty}</p>
      )}
    </div>
  );
}

// always compares 4 weeks against 12 months, so it ignores the global time range toggle
export default function RisingFalling() {
  const recent = useApi(endpoints.artists("short_term"));
  const longer = useApi(endpoints.artists("long_term"));

  const { rising, falling } = useMemo(
    () => ({
      rising: risingArtists(recent.data?.items, longer.data?.items),
      falling: fallingArtists(recent.data?.items, longer.data?.items),
    }),
    [recent.data, longer.data]
  );

  const error = recent.error || longer.error;
  const retry = () => {
    recent.reload();
    longer.reload();
  };

  return (
    <Card
      title="Rising & falling"
      icon="trending"
      subtitle="How your last 4 weeks compare with your past year"
      className="h-full"
    >
      {error ? (
        <ErrorState error={error} onRetry={retry} />
      ) : recent.loading || longer.loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <SkeletonRows count={4} round />
          <SkeletonRows count={4} round />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
          <Section
            title="Recent favorites"
            description="Playing these way more lately than over the year"
            entries={rising}
            empty="No big risers. Your recent favorites match your year."
            renderRow={({ artist, rank, change }) => (
              <MediaRow
                key={artist.id}
                image={artist.thumb}
                shape="round"
                title={artist.name}
                subtitle={<RisingBadge change={change} />}
                meta={<span className="text-xs">#{rank + 1} lately</span>}
                href={artist.url}
              />
            )}
          />
          <Section
            title="Falling off"
            description="Year-long favorites you've barely played lately"
            entries={falling}
            empty="Nobody's slipping. You're still playing all your top artists."
            renderRow={({ artist, rank, change }) => (
              <MediaRow
                key={artist.id}
                image={artist.thumb}
                shape="round"
                title={artist.name}
                subtitle={<FallingBadge change={change} />}
                meta={<span className="text-xs">#{rank + 1} this year</span>}
                href={artist.url}
              />
            )}
          />
        </div>
      )}
    </Card>
  );
}
