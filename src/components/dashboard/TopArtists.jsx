import Card from "../ui/Card";
import MediaRow, { PopularityBar } from "../ui/MediaRow";
import Spotlight from "../ui/Spotlight";
import { Skeleton, SkeletonRows } from "../ui/Skeleton";
import { EmptyState, ErrorState } from "../ui/States";
import { endpoints, TIME_RANGE_OPTIONS, useApi } from "@/lib/api";
import { titleCase } from "@/lib/format";

function genreLine(artist, count) {
  return artist.genres.slice(0, count).map(titleCase).join(" · ");
}

export default function TopArtists({ range }) {
  const { data, error, loading, reload } = useApi(endpoints.artists(range));
  const artists = data?.items ?? [];
  const [first, ...rest] = artists;
  const rangeLabel = TIME_RANGE_OPTIONS.find((option) => option.value === range)?.label;

  return (
    <Card title="Top artists" icon="user" subtitle={rangeLabel} className="h-full">
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading ? (
        <>
          <Skeleton className="mb-3 h-28 w-full rounded-xl sm:h-32" />
          <SkeletonRows round />
        </>
      ) : !first ? (
        <EmptyState
          icon="user"
          title="No top artists yet"
          description="Keep listening and Spotify will start ranking your favorites."
        />
      ) : (
        <>
          <Spotlight
            image={first.image}
            shape="round"
            eyebrow="Your #1 artist"
            title={first.name}
            subtitle={genreLine(first, 3)}
            href={first.url}
          />
          <ol className="mt-3 max-h-[360px] space-y-0.5 overflow-y-auto pr-1 sm:max-h-[480px] sm:overscroll-contain">
            {rest.map((artist, index) => (
              <MediaRow
                key={artist.id}
                rank={index + 2}
                image={artist.thumb}
                shape="round"
                title={artist.name}
                subtitle={genreLine(artist, 2)}
                meta={<PopularityBar value={artist.popularity} />}
                href={artist.url}
              />
            ))}
          </ol>
        </>
      )}
    </Card>
  );
}
