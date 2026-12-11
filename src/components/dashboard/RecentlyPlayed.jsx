import { useMemo } from "react";
import Card from "../ui/Card";
import MediaRow from "../ui/MediaRow";
import Button from "../ui/Button";
import { SkeletonRows } from "../ui/Skeleton";
import { EmptyState, ErrorState } from "../ui/States";
import { Icon } from "../ui/icons";
import { recentSummary } from "@/lib/stats";
import { formatNumber, formatRelativeTime, formatSpan, joinArtists } from "@/lib/format";

export default function RecentlyPlayed({ recent }) {
  const { data, error, loading, refreshing, reload } = recent;

  const items = useMemo(() => data?.items ?? [], [data]);
  const summary = useMemo(() => recentSummary(items), [items]);

  return (
    <Card
      title="Recently played"
      icon="clock"
      subtitle={
        summary &&
        `${formatNumber(summary.minutes)} minutes of music from ${summary.uniqueArtists} artists over ${formatSpan(summary.spanMs)}`
      }
      action={
        <Button
          variant="ghost"
          size="sm"
          onClick={reload}
          disabled={loading || refreshing}
          aria-label="Refresh recently played"
          title="Refresh"
          className="!px-2"
        >
          <Icon name="refresh" className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
        </Button>
      }
    >
      {error && !items.length ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading ? (
        <SkeletonRows count={6} />
      ) : !items.length ? (
        <EmptyState title="No recent plays" description="Start listening and your history will show up here." />
      ) : (
        <ol className="grid max-h-[360px] grid-cols-1 gap-x-6 gap-y-0.5 overflow-y-auto pr-1 sm:max-h-[480px] sm:overscroll-contain lg:grid-cols-2">
          {items.map((item) => (
            <MediaRow
              key={`${item.playedAt}-${item.track.id}`}
              image={item.track.album.thumb}
              title={item.track.name}
              subtitle={joinArtists(item.track.artists)}
              meta={
                <time dateTime={item.playedAt} title={new Date(item.playedAt).toLocaleString()}>
                  {formatRelativeTime(item.playedAt)}
                </time>
              }
              href={item.track.url}
            />
          ))}
        </ol>
      )}
    </Card>
  );
}
