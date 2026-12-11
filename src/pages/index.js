import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { signIn, useSession } from "next-auth/react";
import DashboardPreview from "@/components/landing/DashboardPreview";
import Button from "@/components/ui/Button";
import { Icon, SpotifyLogo } from "@/components/ui/icons";

const ERROR_MESSAGES = {
  AccessDenied: "You declined access on Spotify. Connect again whenever you're ready.",
  OAuthSignin: "We couldn't start the Spotify login. Check the app's client ID and secret.",
  OAuthCallback: "Spotify sent us back with an error. Check the app's redirect URI and try again.",
  Callback: "Spotify sent us back with an error. Check the app's redirect URI and try again.",
};

function ConnectButton() {
  const { status } = useSession();

  if (status === "authenticated") {
    return (
      <Button href="/dashboard" variant="primary" size="lg">
        Open your dashboard
        <Icon name="arrowRight" className="size-5" />
      </Button>
    );
  }

  return (
    <Button variant="primary" size="lg" onClick={() => signIn("spotify", { callbackUrl: "/dashboard" })}>
      <SpotifyLogo className="size-5" />
      Connect with Spotify
    </Button>
  );
}

export default function Home() {
  const router = useRouter();
  const { status } = useSession();
  const error = router.query.error;
  const errorMessage = error && (ERROR_MESSAGES[error] ?? "Sign-in failed. Please try again.");

  return (
    <>
      <Head>
        <title>Spotify Stats · Your listening, decoded</title>
      </Head>

      <div className="relative flex min-h-screen flex-col overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-[radial-gradient(ellipse_at_top,rgba(29,185,84,0.18),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]"
        />

        <nav className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="focus-ring flex items-center gap-2.5 rounded-md">
            <SpotifyLogo className="size-7 text-spotify" />
            <span className="font-bold tracking-tight text-zinc-50">Spotify Stats</span>
          </Link>
          {status === "authenticated" ? (
            <Button href="/dashboard" size="sm">
              Dashboard
            </Button>
          ) : (
            <Button size="sm" onClick={() => signIn("spotify", { callbackUrl: "/dashboard" })}>
              Sign in
            </Button>
          )}
        </nav>

        <main className="relative flex flex-1 items-center">
          <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 py-8 sm:gap-16 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-12 lg:px-8">
            <div className="animate-fade-up text-center lg:text-left">
              {errorMessage && (
                <div
                  role="alert"
                  className="mb-8 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 text-left text-sm text-red-200"
                >
                  <Icon name="warning" className="size-5 shrink-0 text-red-400" />
                  {errorMessage}
                </div>
              )}

              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-300">
                <span className="size-1.5 rounded-full bg-spotify" />
                Free · Read-only · Nothing stored
              </p>

              <h1 className="mt-6 text-5xl font-black tracking-tight text-zinc-50 sm:text-6xl lg:text-7xl">
                Your Spotify Stats
               
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:mt-6 sm:text-lg lg:mx-0">
                Wrapped, any day of the year. See your top artists and tracks, the genres that define you,
                who&apos;s rising in your rotation, and when you listen most.
              </p>

              <div className="mt-8 flex justify-center sm:mt-10 lg:justify-start">
                <ConnectButton />
              </div>

              {/* inline icon instead of flex so it stays attached to the first word when the line wraps */}
              <p className="mt-5 text-balance text-sm text-zinc-500 sm:mt-6">
                <Icon name="lock" className="-mt-0.5 mr-1.5 inline-block size-4 align-middle" />
                Uses Spotify&apos;s official login. We never see your password.
              </p>
            </div>

            <div className="animate-fade-up mx-auto w-full max-w-lg [animation-delay:150ms] lg:max-w-none">
              <DashboardPreview />
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
