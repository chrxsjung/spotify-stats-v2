import { getToken } from "next-auth/jwt";
import { safeImageUrl, safeSpotifyUrl } from "./url-policy.mjs";

const SPOTIFY_API = "https://api.spotify.com/v1";

export const TIME_RANGES = ["short_term", "medium_term", "long_term"];

// spotify rate limits per app, not per user, so one user hammering these routes could get
// every user throttled. the dashboard's normal traffic is well under this ceiling
export const RATE_LIMIT_MAX = 120;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_KEYS = 10_000;

// in-memory, so on multi-instance or serverless deployments each instance counts separately;
// it caps abuse per instance rather than being a hard global limit
const rateBuckets = new Map();

export function checkRateLimit(key, now = Date.now()) {
  let bucket = rateBuckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    if (rateBuckets.size >= RATE_LIMIT_MAX_KEYS) {
      for (const [k, b] of rateBuckets) if (now >= b.resetAt) rateBuckets.delete(k);
    }
    bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateBuckets.set(key, bucket);
  }
  bucket.count += 1;
  return {
    allowed: bucket.count <= RATE_LIMIT_MAX,
    retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000),
  };
}

class SpotifyError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// every route is get-only, needs a session, and must never leak spotify error bodies to the client
export function spotifyRoute(handler) {
  return async function route(req, res) {
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return res.status(405).json({ error: "Method not allowed" });
    }

    res.setHeader("Cache-Control", "private, no-store");

    try {
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
      if (!token?.accessToken) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const limit = checkRateLimit(token.sub ?? token.accessToken);
      if (!limit.allowed) {
        res.setHeader("Retry-After", String(limit.retryAfterSeconds));
        return res.status(429).json({ error: "Too many requests, slow down a little" });
      }

      const spotify = async (path) => {
        const response = await fetch(`${SPOTIFY_API}${path}`, {
          headers: { Authorization: `Bearer ${token.accessToken}` },
          cache: "no-store",
        });
        if (response.status === 204) return null;
        if (!response.ok) {
          throw new SpotifyError(response.status, `spotify ${path} returned ${response.status}`);
        }
        return response.json();
      };

      return await handler(req, res, spotify);
    } catch (error) {
      if (error.status === 401) {
        return res.status(401).json({ error: "Your Spotify session expired" });
      }
      if (error.status === 403) {
        return res.status(403).json({ error: "Spotify denied access to this data" });
      }
      if (error.status === 429) {
        return res.status(429).json({ error: "Spotify is rate limiting requests, try again shortly" });
      }
      console.error(`spotify api error (${req.url}):`, error.message);
      return res.status(502).json({ error: "Couldn't load data from Spotify" });
    }
  };
}

export function parseTimeRange(value = "long_term") {
  return TIME_RANGES.includes(value) ? value : null;
}

// spotify returns images largest-first; the second one (~300px) is plenty for list thumbnails
function pickImages(images = []) {
  return {
    image: safeImageUrl(images[0]?.url),
    thumb: safeImageUrl(images[1]?.url ?? images[0]?.url),
  };
}

export function slimProfile(profile) {
  return {
    displayName: profile.display_name ?? null,
    country: profile.country ?? null,
    followers: profile.followers?.total ?? null,
    product: profile.product ?? null,
    image: safeImageUrl(profile.images?.[0]?.url),
    url: safeSpotifyUrl(profile.external_urls?.spotify),
  };
}

export function slimArtist(artist) {
  return {
    id: artist.id,
    name: artist.name,
    genres: artist.genres ?? [],
    popularity: artist.popularity ?? null,
    url: safeSpotifyUrl(artist.external_urls?.spotify),
    ...pickImages(artist.images),
  };
}

export function slimTrack(track) {
  return {
    id: track.id,
    name: track.name,
    artists: (track.artists ?? []).map((artist) => ({ id: artist.id, name: artist.name })),
    album: {
      name: track.album?.name ?? "",
      releaseDate: track.album?.release_date ?? null,
      ...pickImages(track.album?.images),
    },
    durationMs: track.duration_ms ?? 0,
    explicit: Boolean(track.explicit),
    popularity: track.popularity ?? null,
    url: safeSpotifyUrl(track.external_urls?.spotify),
  };
}
