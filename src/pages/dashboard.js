import Head from "next/head";
import { useRouter } from "next/router";
import { signIn, useSession } from "next-auth/react";
import Header from "@/components/dashboard/Header";
import ProfileCard from "@/components/dashboard/ProfileCard";
import NowPlaying from "@/components/dashboard/NowPlaying";
import GlanceStats from "@/components/dashboard/GlanceStats";
import TopArtists from "@/components/dashboard/TopArtists";
import TopTracks from "@/components/dashboard/TopTracks";
import TopGenres from "@/components/dashboard/TopGenres";
import RisingFalling from "@/components/dashboard/RisingFalling";
import ListeningClock from "@/components/dashboard/ListeningClock";
import Eras from "@/components/dashboard/Eras";
import RecentlyPlayed from "@/components/dashboard/RecentlyPlayed";
import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Icon } from "@/components/ui/icons";
import { DEFAULT_TIME_RANGE, endpoints, TIME_RANGE_OPTIONS, useApi } from "@/lib/api";

const RECENT_REFRESH_MS = 2 * 60 * 1000;

function SessionExpiredBanner() {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-4 sm:flex-row sm:items-center"
    >
      <p className="flex items-center gap-2 text-sm text-amber-100">
        <Icon name="warning" className="size-5 text-amber-300" />
        Your Spotify connection expired. Reconnect to keep your stats up to date.
      </p>
      <Button size="sm" variant="primary" onClick={() => signIn("spotify")}>
        Reconnect
      </Button>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading your dashboard">
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        <Skeleton className="h-48 rounded-2xl lg:col-span-5" />
        <Skeleton className="h-48 rounded-2xl lg:col-span-7" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <Skeleton className="h-[520px] rounded-2xl" />
        <Skeleton className="h-[520px] rounded-2xl" />
      </div>
    </div>
  );
}

// only mounted once the session is confirmed, so no spotify request fires for logged-out visitors
function DashboardContent({ range, sessionExpired }) {
  const recent = useApi(endpoints.recent, { refreshInterval: RECENT_REFRESH_MS });

  return (
    <div className="space-y-4 sm:space-y-6">
      {sessionExpired && <SessionExpiredBanner />}

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ProfileCard />
        </div>
        <div className="lg:col-span-7">
          <NowPlaying />
        </div>
      </div>

      <GlanceStats range={range} />

      <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-2">
        <TopArtists range={range} />
        <TopTracks range={range} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <TopGenres range={range} />
        </div>
        <div className="lg:col-span-7">
          <RisingFalling />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ListeningClock recent={recent} />
        </div>
        <div className="lg:col-span-5">
          <Eras range={range} />
        </div>
      </div>

      <RecentlyPlayed recent={recent} />
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/");
    },
  });

  // the range lives in the url so a refresh or shared link keeps the same view
  const range = TIME_RANGE_OPTIONS.some((option) => option.value === router.query.range)
    ? router.query.range
    : DEFAULT_TIME_RANGE;

  const setRange = (value) => {
    router.replace({ pathname: router.pathname, query: { ...router.query, range: value } }, undefined, {
      shallow: true,
      scroll: false,
    });
  };

  return (
    <>
      <Head>
        <title>Your dashboard · Spotify Stats</title>
      </Head>

      <div className="relative min-h-screen">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top,rgba(29,185,84,0.12),transparent_65%)]"
        />

        <Header range={range} onRangeChange={setRange} />

        <main className="relative mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          {status === "authenticated" ? (
            <DashboardContent range={range} sessionExpired={session.error === "RefreshAccessTokenError"} />
          ) : (
            <PageSkeleton />
          )}
        </main>
      </div>
    </>
  );
}
