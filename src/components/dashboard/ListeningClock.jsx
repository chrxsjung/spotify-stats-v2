import { useMemo } from "react";
import Card from "../ui/Card";
import { Skeleton } from "../ui/Skeleton";
import { EmptyState, ErrorState } from "../ui/States";
import { listenerType, listeningClock } from "@/lib/stats";
import { formatHour } from "@/lib/format";

export default function ListeningClock({ recent }) {
  const { data, error, loading, reload } = recent;
  const clock = useMemo(() => listeningClock(data?.items), [data]);
  const type = listenerType(clock.peakHour);

  return (
    <Card
      title="Listening clock"
      icon="clock"
      subtitle={`When you pressed play, from your last ${data?.items.length ?? 50} tracks`}
      className="h-full"
    >
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading ? (
        <>
          <Skeleton className="h-8 w-40" />
          <Skeleton className="mt-6 h-36 w-full" />
        </>
      ) : !type ? (
        <EmptyState icon="clock" title="No recent plays" description="Play a few songs and check back." />
      ) : (
        <>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-2xl font-bold tracking-tight text-zinc-50">{type.label}</p>
              <p className="text-sm text-zinc-400">{type.description}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Peak hour</p>
              <p className="text-lg font-semibold tabular-nums text-spotify">{formatHour(clock.peakHour)}</p>
            </div>
          </div>

          <div role="img" aria-label={`Plays by hour of day. Busiest hour is ${formatHour(clock.peakHour)}.`}>
            <div className="flex h-36 items-end gap-[3px] sm:gap-1">
              {clock.hours.map((count, hour) => (
                <div
                  key={hour}
                  title={`${formatHour(hour)}: ${count} play${count === 1 ? "" : "s"}`}
                  className="group flex h-full flex-1 items-end"
                >
                  <div
                    className={`w-full rounded-t-sm transition-[height] duration-700 ease-out ${
                      hour === clock.peakHour
                        ? "bg-spotify"
                        : count
                          ? "bg-spotify/40 group-hover:bg-spotify/70"
                          : "bg-white/[0.05]"
                    }`}
                    style={{ height: `${count ? Math.max((count / clock.max) * 100, 6) : 3}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-4 text-[11px] text-zinc-500" aria-hidden="true">
              <span>12 AM</span>
              <span>6 AM</span>
              <span>12 PM</span>
              <span>6 PM</span>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
