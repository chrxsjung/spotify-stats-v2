// shared by next.config.mjs (csp img-src) and the api routes (url validation),
// so the browser policy and the server-side filter can never drift apart.
// spotify serves art from its cdns; profile photos of facebook-linked accounts come from facebook's
export const IMAGE_HOST_SUFFIXES = ["scdn.co", "spotifycdn.com", "fbcdn.net", "fbsbx.com"];

const SPOTIFY_LINK_HOST = "open.spotify.com";

function parseHttpsUrl(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

// links from spotify end up in <a href>, so anything other than an https open.spotify.com
// url (e.g. javascript:) is dropped instead of trusting the upstream response
export function safeSpotifyUrl(value) {
  const url = parseHttpsUrl(value);
  return url && url.hostname === SPOTIFY_LINK_HOST ? url.href : null;
}

export function safeImageUrl(value) {
  const url = parseHttpsUrl(value);
  if (!url) return null;
  const allowed = IMAGE_HOST_SUFFIXES.some((suffix) => url.hostname.endsWith(`.${suffix}`));
  return allowed ? url.href : null;
}
