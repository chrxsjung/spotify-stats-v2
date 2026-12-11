import Link from "next/link";

const variants = {
  primary: "bg-spotify text-black hover:bg-spotify-light shadow-lg shadow-spotify/20",
  secondary: "bg-white/[0.06] text-zinc-100 hover:bg-white/10 border border-white/10",
  ghost: "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06]",
};

const sizes = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
};

export default function Button({
  variant = "secondary",
  size = "md",
  href,
  className = "",
  children,
  ...props
}) {
  const classes = `focus-ring inline-flex items-center justify-center rounded-full font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
