import { Icon } from "./icons";

export function Artwork({ src, shape = "square", className = "size-12" }) {
  const radius = shape === "round" ? "rounded-full" : "rounded-md";
  if (!src) {
    return (
      <div className={`flex shrink-0 items-center justify-center bg-zinc-800 ${radius} ${className}`}>
        <Icon name={shape === "round" ? "user" : "note"} className="size-1/2 text-zinc-600" />
      </div>
    );
  }
  // alt is empty because the name is always rendered as text right next to the image
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      className={`shrink-0 bg-zinc-800 object-cover ${radius} ${className}`}
    />
  );
}

export function PopularityBar({ value }) {
  if (!Number.isFinite(value)) return null;
  return (
    <div className="flex items-center gap-2" title={`Popularity ${value}/100`}>
      <div className="h-1 w-14 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div className="h-full rounded-full bg-spotify/80" style={{ width: `${value}%` }} />
      </div>
      <span className="sr-only">Popularity {value} out of 100</span>
    </div>
  );
}

export default function MediaRow({ rank, image, shape, title, subtitle, meta, href, badge }) {
  const body = (
    <>
      {rank !== undefined && (
        <span className="w-5 shrink-0 text-right text-sm tabular-nums text-zinc-500">{rank}</span>
      )}
      <Artwork src={image} shape={shape} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 truncate font-medium text-zinc-100">
          <span className="truncate">{title}</span>
          {badge}
        </p>
        {subtitle && <p className="truncate text-sm text-zinc-400">{subtitle}</p>}
      </div>
      {meta && <div className="hidden shrink-0 text-right text-sm text-zinc-500 xs:block">{meta}</div>}
      {href && (
        <Icon
          name="external"
          className="hidden size-4 shrink-0 text-zinc-600 opacity-0 sm:block transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        />
      )}
    </>
  );

  // relative keeps the absolutely positioned sr-only labels anchored to the row; without it they
  // escape any scrolling list they're in and stretch the page with invisible overflow
  const rowClass = "relative flex items-center gap-3 rounded-lg px-1.5 py-2 sm:gap-4 sm:px-2";

  return (
    <li>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`group focus-ring transition-colors hover:bg-white/[0.04] ${rowClass}`}
        >
          {body}
          <span className="sr-only">(opens in Spotify)</span>
        </a>
      ) : (
        <div className={rowClass}>{body}</div>
      )}
    </li>
  );
}
