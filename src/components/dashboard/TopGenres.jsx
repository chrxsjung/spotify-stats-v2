import { useMemo } from "react";
import Card from "../ui/Card";
import BarRow from "../ui/BarRow";
import { Skeleton } from "../ui/Skeleton";
import { EmptyState, ErrorState } from "../ui/States";
import { endpoints, useApi } from "@/lib/api";
import { countGenres } from "@/lib/stats";
import { titleCase } from "@/lib/format";

const SHOWN = 10;

export default function TopGenres({ range }) {
  const { data, error, loading, reload } = useApi(endpoints.artists(range));
  const genres = useMemo(() => countGenres(data?.items).slice(0, SHOWN), [data]);
  const max = genres[0]?.count ?? 1;

  return (
    <Card
      title="Top genres"
      icon="tag"
      subtitle={`Ranked by how many of your top ${data?.items.length ?? 50} artists play them`}
      className="h-full"
    >
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-5">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-1.5 w-full" />
            </div>
          ))}
        </div>
      ) : !genres.length ? (
        <EmptyState
          icon="tag"
          title="No genre data"
          description="Spotify didn't return genres for your top artists."
        />
      ) : (
        <ol className="space-y-4">
          {genres.map((genre, index) => (
            <BarRow
              key={genre.name}
              label={titleCase(genre.name)}
              value={`${genre.count} artist${genre.count === 1 ? "" : "s"}`}
              fill={genre.count / max}
              highlight={index === 0}
            />
          ))}
        </ol>
      )}
    </Card>
  );
}
