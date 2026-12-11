import Card from "../ui/Card";
import MediaRow from "../ui/MediaRow";
import Spotlight from "../ui/Spotlight";
import { Skeleton, SkeletonRows } from "../ui/Skeleton";
import { EmptyState, ErrorState } from "../ui/States";
import { endpoints, TIME_RANGE_OPTIONS, useApi } from "@/lib/api";
import { formatDuration, joinArtists } from "@/lib/format";

function ExplicitBadge() {
  return (
    <abbr
      title="Explicit"
      className="shrink-0 rounded-sm bg-zinc-700 px-1 text-[10px] font-bold leading-4 text-zinc-300 no-underline"
    >
      E
    </abbr>
  );
}

export default function TopTracks({ range }) {
  const { data, error, loading, reload } = useApi(endpoints.tracks(range));
  const tracks = data?.items ?? [];
  const [first, ...rest] = tracks;
  const rangeLabel = TIME_RANGE_OPTIONS.find((option) => option.value === range)?.label;

  return (
    <Card title="Top tracks" icon="note" subtitle={rangeLabel} className="h-full">
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading ? (
        <>
          <Skeleton className="mb-3 h-28 w-full rounded-xl sm:h-32" />
          <SkeletonRows />
        </>
      ) : !first ? (
        <EmptyState
          title="No top tracks yet"
          description="Keep listening and Spotify will start ranking your favorites."
        />
      ) : (
        <>
          <Spotlight
            image={first.album.image}
            eyebrow="Your #1 track"
            title={first.name}
            subtitle={joinArtists(first.artists)}
            href={first.url}
          />
          <ol className="mt-3 max-h-[360px] space-y-0.5 overflow-y-auto pr-1 sm:max-h-[480px] sm:overscroll-contain">
            {rest.map((track, index) => (
              <MediaRow
                key={track.id}
                rank={index + 2}
                image={track.album.thumb}
                title={track.name}
                badge={track.explicit && <ExplicitBadge />}
                subtitle={`${joinArtists(track.artists)} · ${track.album.name}`}
                meta={<span className="tabular-nums">{formatDuration(track.durationMs)}</span>}
                href={track.url}
              />
            ))}
          </ol>
        </>
      )}
    </Card>
  );
}
