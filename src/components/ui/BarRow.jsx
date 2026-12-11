export default function BarRow({ label, value, fill, highlight = false }) {
  return (
    <li className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className={`truncate ${highlight ? "font-semibold text-zinc-50" : "text-zinc-300"}`}>
          {label}
        </span>
        <span className="shrink-0 tabular-nums text-zinc-500">{value}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${
            highlight ? "bg-spotify" : "bg-spotify/50"
          }`}
          style={{ width: `${Math.max(fill * 100, 2)}%` }}
        />
      </div>
    </li>
  );
}
