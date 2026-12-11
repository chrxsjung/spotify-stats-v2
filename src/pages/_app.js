import { SessionProvider } from "next-auth/react";
import "@/styles/globals.css";

// must stay shorter than the token refresh window in the nextauth config
const SESSION_REFETCH_SECONDS = 4 * 60;

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  return (
    <SessionProvider session={session} refetchInterval={SESSION_REFETCH_SECONDS}>
      <Component {...pageProps} />
    </SessionProvider>
  );
}
