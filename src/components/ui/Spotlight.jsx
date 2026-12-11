import { Artwork } from "./MediaRow";

// the #1 item in a list gets a hero treatment with its artwork bleeding into the background
export default function Spotlight({ image, shape = "square", eyebrow, title, subtitle, href }) {
  const Tag = href ? "a" : "div";
  const linkProps = href ? { href, target: "_blank", rel: "noopener noreferrer" } : {};

  return (
    <Tag
      {...linkProps}
      className="group focus-ring relative flex items-center gap-4 overflow-hidden rounded-xl border border-white/[0.06] p-3.5 sm:gap-5 sm:p-5"
    >
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full scale-125 object-cover opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-40"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-zinc-950/70 to-zinc-950/10" />
      <Artwork src={image} shape={shape} className="relative size-16 shadow-xl shadow-black/40 sm:size-24" />
      <div className="relative min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-spotify">{eyebrow}</p>
        <p className="mt-1 line-clamp-2 break-words text-lg font-bold leading-tight tracking-tight text-zinc-50 decoration-2 underline-offset-4 group-hover:underline sm:line-clamp-1 sm:text-2xl">
          {title}
        </p>
        {subtitle && <p className="mt-1 truncate text-sm text-zinc-300">{subtitle}</p>}
      </div>
      {href && <span className="sr-only">(opens in Spotify)</span>}
    </Tag>
  );
}
