export default function SegmentedControl({ options, value, onChange, label }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-full border border-white/10 bg-zinc-900/80 p-1"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`focus-ring rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
              active ? "bg-spotify text-black" : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            <span className="sm:hidden" aria-hidden="true">{option.short}</span>
            <span className="sr-only sm:not-sr-only">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
