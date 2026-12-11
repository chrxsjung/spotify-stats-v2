export function Skeleton({ className = "" }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-md bg-white/[0.06] ${className}`} />;
}

// mirrors the media row's dimensions so content doesn't jump when data arrives
export function SkeletonRows({ count = 5, round = false }) {
  return (
    <ul className="space-y-1" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex items-center gap-4 px-2 py-2">
          <Skeleton className="h-4 w-5" />
          <Skeleton className={`size-12 shrink-0 ${round ? "rounded-full" : "rounded-md"}`} />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </li>
      ))}
    </ul>
  );
}
