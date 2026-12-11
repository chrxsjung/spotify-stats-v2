import { useMemo } from "react";
import { Skeleton } from "../ui/Skeleton";
import { Icon } from "../ui/icons";
import { endpoints, useApi } from "@/lib/api";
import { artistLoyalty, countGenres, decadeBreakdown, mainstreamScore } from "@/lib/stats";
import { formatPercent, titleCase } from "@/lib/format";

function StatTile({ icon, label, value, detail, loading, index }) {
  return (
    <div
      className="animate-fade-up rounded-2xl border border-white/[0.06] bg-zinc-900/50 p-4 sm:p-5"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
        <Icon name={icon} className="size-4 text-spotify" />
        {label}
      </p>
      {loading ? (
        <>
          <Skeleton className="mt-3 h-7 w-24" />
          <Skeleton className="mt-2 h-3.5 w-32" />
        </>
      ) : (
        <>
          <p className="mt-3 truncate text-xl font-bold tracking-tight text-zinc-50 sm:text-2xl">{value ?? "—"}</p>
          <p className="mt-1 line-clamp-2 text-xs text-zinc-400 sm:text-sm">{detail ?? "Not enough data yet"}</p>
        </>
      )}
    </div>
  );
}

export default function GlanceStats({ range }) {
  const tracks = useApi(endpoints.tracks(range));
  const artists = useApi(endpoints.artists(range));

  const stats = useMemo(() => {
    const trackList = tracks.data?.items ?? [];
    const artistList = artists.data?.items ?? [];
    const decades = decadeBreakdown(trackList);
    return {
      mainstream: mainstreamScore(trackList),
      topGenre: countGenres(artistList)[0],
      topDecade: decades.reduce((best, d) => (!best || d.count > best.count ? d : best), null),
      loyalty: artistLoyalty(trackList),
      artistCount: artistList.length,
    };
  }, [tracks.data, artists.data]);

  const { mainstream, topGenre, topDecade, loyalty, artistCount } = stats;

  const tiles = [
    {
      icon: "fire",
      label: "Mainstream score",
      loading: tracks.loading,
      value: mainstream && (
        <>
          {mainstream.score}
          <span className="text-base font-medium text-zinc-500">/100</span>
        </>
      ),
      detail: mainstream?.label,
    },
    {
      icon: "tag",
      label: "Top genre",
      loading: artists.loading,
      value: topGenre && titleCase(topGenre.name),
      detail: topGenre && `In ${topGenre.count} of your top ${artistCount} artists`,
    },
    {
      icon: "calendar",
      label: "Favorite era",
      loading: tracks.loading,
      value: topDecade?.label,
      detail: topDecade && `${formatPercent(topDecade.share)} of your top tracks`,
    },
    {
      icon: "heart",
      label: "Most loyal to",
      loading: tracks.loading,
      value: loyalty?.artist.name,
      detail: loyalty && `${loyalty.count} of your top ${loyalty.total} tracks`,
    },
  ];

  return (
    <section aria-label="At a glance" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {tiles.map((tile, index) => (
        <StatTile key={tile.label} index={index} {...tile} />
      ))}
    </section>
  );
}
