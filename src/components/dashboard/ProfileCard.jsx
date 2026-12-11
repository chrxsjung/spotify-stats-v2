import Card from "../ui/Card";
import { Artwork } from "../ui/MediaRow";
import { Skeleton } from "../ui/Skeleton";
import { ErrorState } from "../ui/States";
import { Icon } from "../ui/icons";
import { endpoints, useApi } from "@/lib/api";
import { countryName, formatNumber, greeting } from "@/lib/format";

function Pill({ children, accent = false }) {
  return (
    <li
      className={`rounded-full px-2.5 py-1 text-xs sm:px-3 font-medium ${
        accent ? "bg-spotify/15 text-spotify" : "bg-white/[0.06] text-zinc-300"
      }`}
    >
      {children}
    </li>
  );
}

export default function ProfileCard() {
  const { data, error, loading, reload } = useApi(endpoints.profile);

  return (
    <Card className="relative h-full overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-spotify/10 blur-3xl"
      />

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <div className="relative flex h-full items-center gap-4 sm:gap-5">
          {loading ? (
            <Skeleton className="size-16 shrink-0 rounded-full sm:size-24" />
          ) : (
            <Artwork src={data.image} shape="round" className="size-16 ring-4 ring-white/[0.06] sm:size-24" />
          )}

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-spotify">{greeting()}</p>
            {loading ? (
              <Skeleton className="mt-2 h-8 w-40 max-w-full" />
            ) : (
              <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight text-zinc-50 sm:mt-1 sm:text-3xl">
                {data.displayName}
              </h1>
            )}

            {!loading && (
              <ul className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                {data.product && (
                  <Pill accent={data.product === "premium"}>
                    {data.product === "premium" ? "Premium" : "Free plan"}
                  </Pill>
                )}
                {data.followers !== null && (
                  <Pill>
                    {formatNumber(data.followers)} follower{data.followers === 1 ? "" : "s"}
                  </Pill>
                )}
                {data.country && <Pill>{countryName(data.country)}</Pill>}
              </ul>
            )}

            {data?.url && (
              <a
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring mt-3 inline-flex sm:mt-4 items-center gap-1.5 rounded text-sm text-zinc-400 transition-colors hover:text-zinc-100"
              >
                View profile on Spotify
                <Icon name="external" className="size-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
