import { useId } from "react";
import { Icon } from "./icons";

export default function Card({ title, subtitle, icon, action, children, className = "" }) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={`min-w-0 rounded-2xl border border-white/[0.06] bg-zinc-900/50 p-4 shadow-sm shadow-black/20 sm:p-6 ${className}`}
    >
      {(title || action) && (
        <header className="relative mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id={headingId} className="flex items-center gap-2 text-base font-semibold text-zinc-50">
              {icon && <Icon name={icon} className="size-4 text-spotify" />}
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
