import { Icon } from "../ui/icons";

// illustrative mock with made-up names, so the landing page shows the product without needing real data
const SAMPLE_ARTISTS = [
  { name: "Neon Harbor", genre: "Indie pop", art: "from-pink-500 to-orange-400" },
  { name: "Velvet Static", genre: "Alt R&B", art: "from-violet-500 to-indigo-500" },
  { name: "The Paper Moons", genre: "Bedroom pop", art: "from-sky-400 to-cyan-300" },
  { name: "Juno Vale", genre: "Synthwave", art: "from-amber-400 to-rose-500" },
];

const SAMPLE_GENRES = [
  ["Indie pop", 100],
  ["Alt R&B", 78],
  ["Bedroom pop", 61],
  ["Synthwave", 42],
];

const SAMPLE_CLOCK = [2, 1, 0, 0, 0, 0, 1, 2, 3, 2, 2, 3, 4, 3, 3, 4, 5, 6, 7, 8, 9, 10, 8, 5];

export default function DashboardPreview() {
  return (
    <div aria-hidden="true" className="relative select-none">
      <div className="absolute -inset-10 rounded-[3rem] bg-spotify/20 blur-3xl" />

      <div className="relative rounded-2xl border border-white/10 bg-zinc-900/90 p-4 shadow-2xl shadow-black/60 backdrop-blur sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-zinc-700" />
            <span className="size-2.5 rounded-full bg-zinc-700" />
            <span className="size-2.5 rounded-full bg-zinc-700" />
          </div>
          <div className="flex rounded-full bg-zinc-800 p-0.5 text-[10px] font-semibold">
            <span className="rounded-full bg-spotify px-2 py-0.5 text-black">4W</span>
            <span className="px-2 py-0.5 text-zinc-400">6M</span>
            <span className="px-2 py-0.5 text-zinc-400">1Y</span>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          <div className="col-span-3 min-w-0 rounded-xl bg-white/[0.03] p-3">
            <p className="mb-2 text-[11px] font-semibold text-zinc-400">Top artists</p>
            <ul className="space-y-2">
              {SAMPLE_ARTISTS.map((artist, i) => (
                <li key={artist.name} className="flex items-center gap-2 sm:gap-2.5">
                  <span className="w-3 shrink-0 text-[10px] tabular-nums text-zinc-500">{i + 1}</span>
                  <span className={`size-6 shrink-0 rounded-full bg-gradient-to-br sm:size-7 ${artist.art}`} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-zinc-100">{artist.name}</p>
                    <p className="truncate text-[10px] text-zinc-500">{artist.genre}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 min-w-0 space-y-2 sm:space-y-3">
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">Mainstream</p>
              <p className="mt-1 text-xl font-bold text-zinc-50">
                38<span className="text-xs text-zinc-500">/100</span>
              </p>
              <p className="text-[10px] text-zinc-400">Off the beaten path</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="mb-2 text-[11px] font-semibold text-zinc-400">Genres</p>
              <ul className="space-y-1.5">
                {SAMPLE_GENRES.map(([genre, width], i) => (
                  <li key={genre}>
                    <p className="text-[10px] text-zinc-300">{genre}</p>
                    <div className="mt-0.5 h-1 rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${i === 0 ? "bg-spotify" : "bg-spotify/50"}`}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-white/[0.03] p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-semibold text-zinc-400">Listening clock</p>
            <p className="text-[10px] font-semibold text-spotify">Night owl</p>
          </div>
          <div className="flex h-12 items-end gap-[2px]">
            {SAMPLE_CLOCK.map((value, hour) => (
              <div
                key={hour}
                className={`flex-1 rounded-t-[2px] ${value === 10 ? "bg-spotify" : "bg-spotify/40"}`}
                style={{ height: `${Math.max(value * 10, 4)}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 flex items-center gap-2.5 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 shadow-xl shadow-black/50 sm:-left-8">
        <span className="flex size-7 items-center justify-center rounded-full bg-spotify/15 text-spotify">
          <Icon name="trending" className="size-4" />
        </span>
        <div>
          <p className="text-[10px] text-zinc-500">On the rise</p>
          <p className="text-xs font-semibold text-zinc-100">Juno Vale ↑ 12</p>
        </div>
      </div>
    </div>
  );
}
