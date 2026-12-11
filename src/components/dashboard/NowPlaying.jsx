import { useEffect, useState } from "react";
import Card from "../ui/Card";
import { Artwork } from "../ui/MediaRow";
import { Skeleton } from "../ui/Skeleton";
import { EmptyState, ErrorState } from "../ui/States";
import { endpoints, useApi } from "@/lib/api";
import { formatDuration, joinArtists } from "@/lib/format";

const POLL_MS = 10 * 1000;

function Equalizer() {
  return (
    <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
      {[0, 0.25, 0.5].map((delay) => (
        <span
          key={delay}
          className="h-full w-[3px] origin-bottom animate-eq rounded-full bg-spotify"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  );
}

function Status({ playing }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-zinc-300">
      {playing ? <Equalizer /> : <span className="size-1.5 rounded-full bg-zinc-500" />}
      {playing ? "Playing" : "Paused"}
    </span>
  );
}

export default function NowPlaying() {
  const { data, error, loading } = useApi(endpoints.nowPlaying, { refreshInterval: POLL_MS });

  // polling every second would burn through spotify's rate limit, so the bar is
  // advanced locally from the last known position between polls
  const [anchor, setAnchor] = useState({ progress: 0, at: 0 });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (data) setAnchor({ progress: data.progressMs, at: Date.now() });
  }, [data]);

  const playing = Boolean(data?.isPlaying);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [playing]);

  const track = data?.track;
  const elapsed = playing ? Math.max(0, now - anchor.at) : 0;
  const progress = track ? Math.min(anchor.progress + elapsed, track.durationMs) : 0;

  return (
    <Card
      title="Now playing"
      icon="note"
      action={track && <Status playing={playing} />}
      className="relative h-full overflow-hidden"
    >
      {track?.album.image && (
        <img
          src={track.album.image}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full scale-125 object-cover opacity-20 blur-3xl"
        />
      )}

      <div className="relative">
        {error ? (
          <ErrorState error={error} />
        ) : loading ? (
          <div className="flex items-center gap-4 sm:gap-5">
            <Skeleton className="size-20 shrink-0 rounded-xl sm:size-28" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="mt-6 h-1 w-full" />
            </div>
          </div>
        ) : !track ? (
          <EmptyState
            icon="pause"
            title="Nothing playing right now"
            description="Start something on Spotify and it'll show up here."
          />
        ) : (
          <div className="flex items-center gap-4 sm:gap-5">
            <a href={track.url} target="_blank" rel="noopener noreferrer" className="focus-ring relative shrink-0 rounded-xl">
              <Artwork src={track.album.image} className="size-20 rounded-xl shadow-2xl shadow-black/50 sm:size-28" />
              <span className="sr-only">Open {track.name} in Spotify</span>
            </a>

            <div className="min-w-0 flex-1">
              <a
                href={track.url}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring line-clamp-2 break-words rounded text-base font-semibold leading-snug text-zinc-50 hover:underline sm:line-clamp-1 sm:text-xl"
              >
                {track.name}
              </a>
              <p className="truncate text-zinc-300">{joinArtists(track.artists)}</p>
              <p className="truncate text-sm text-zinc-500">{track.album.name}</p>

              <div className="mt-4">
                <div
                  role="progressbar"
                  aria-label="Track progress"
                  aria-valuemin={0}
                  aria-valuemax={track.durationMs}
                  aria-valuenow={progress}
                  aria-valuetext={`${formatDuration(progress)} of ${formatDuration(track.durationMs)}`}
                  className="h-1 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-spotify transition-[width] duration-1000 ease-linear"
                    style={{ width: `${(progress / track.durationMs) * 100}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-xs tabular-nums text-zinc-500">
                  <span>{formatDuration(progress)}</span>
                  <span>{formatDuration(track.durationMs)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
