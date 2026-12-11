import { signIn } from "next-auth/react";
import { Icon } from "./icons";
import Button from "./Button";

export function ErrorState({ error, onRetry }) {
  const expired = error?.status === 401;

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.04] px-4 py-8 text-center"
    >
      <Icon name="warning" className="size-6 text-red-400" />
      <p className="text-sm text-zinc-300">
        {expired ? "Your Spotify session expired." : error?.message || "Something went wrong."}
      </p>
      {expired ? (
        <Button size="sm" variant="primary" onClick={() => signIn("spotify")}>
          Reconnect Spotify
        </Button>
      ) : (
        onRetry && (
          <Button size="sm" onClick={onRetry}>
            Try again
          </Button>
        )
      )}
    </div>
  );
}

export function EmptyState({ icon = "note", title, description }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
      <div className="mb-1 rounded-full bg-white/[0.04] p-3">
        <Icon name={icon} className="size-6 text-zinc-500" />
      </div>
      <p className="text-sm font-medium text-zinc-300">{title}</p>
      {description && <p className="max-w-xs text-sm text-zinc-500">{description}</p>}
    </div>
  );
}
