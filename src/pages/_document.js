import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="theme-color" content="#09090b" />
        <meta
          name="description"
          content="Your Spotify listening, decoded: top artists, tracks, genres, rising artists, and when you listen most."
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
