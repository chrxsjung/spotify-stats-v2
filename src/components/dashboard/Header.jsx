import Link from "next/link";
import { signOut } from "next-auth/react";
import SegmentedControl from "../ui/SegmentedControl";
import Button from "../ui/Button";
import { Icon, SpotifyLogo } from "../ui/icons";
import { TIME_RANGE_OPTIONS } from "@/lib/api";

export default function Header({ range, onRangeChange }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-zinc-950/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus-ring flex items-center gap-2.5 rounded-md">
          <SpotifyLogo className="size-7 text-spotify" />
          <span className="hidden font-bold tracking-tight text-zinc-50 sm:inline">Spotify Stats</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <SegmentedControl
            label="Time range"
            options={TIME_RANGE_OPTIONS}
            value={range}
            onChange={onRangeChange}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/" })}
            aria-label="Sign out"
            title="Sign out"
            className="!px-2"
          >
            <Icon name="logout" className="size-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
