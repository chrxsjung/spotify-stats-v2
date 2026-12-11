import { useCallback, useEffect, useState } from "react";

const STALE_MS = 60 * 1000;

// module-level so cards that need the same endpoint (e.g. top artists and genres)
// share one request instead of each hitting spotify
const cache = new Map();

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function fetchJson(url) {
  const res = await fetch(url, { credentials: "include" });
  if (res.status === 204) return null;

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, body.error || "Something went wrong");
  }
  return body;
}

function request(url, force) {
  const entry = cache.get(url);
  if (!force && entry?.promise) return entry.promise;
  if (!force && entry?.time && Date.now() - entry.time < STALE_MS) {
    return Promise.resolve(entry.data);
  }

  const promise = fetchJson(url).then(
    (data) => {
      cache.set(url, { data, time: Date.now() });
      return data;
    },
    (error) => {
      cache.set(url, { data: entry?.data, time: entry?.time });
      throw error;
    }
  );
  cache.set(url, { ...entry, promise });
  return promise;
}

export function useApi(url, { refreshInterval = 0 } = {}) {
  const [state, setState] = useState(() => {
    const hit = url && cache.get(url);
    return { data: hit?.data, error: null, loading: !hit?.time, refreshing: false };
  });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (!url) return;
    // ignore responses that arrive after the url changed, otherwise a slow
    // "12 months" response could overwrite a newer "4 weeks" one
    let ignore = false;

    const hit = cache.get(url);
    setState((prev) => ({
      data: hit?.time ? hit.data : prev.data,
      error: null,
      loading: !hit?.time,
      refreshing: reloadCount > 0,
    }));

    const load = (force) =>
      request(url, force).then(
        (data) => !ignore && setState({ data, error: null, loading: false, refreshing: false }),
        (error) => !ignore && setState((prev) => ({ ...prev, error, loading: false, refreshing: false }))
      );

    load(reloadCount > 0);

    if (!refreshInterval) return () => (ignore = true);

    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load(true);
    }, refreshInterval);

    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [url, refreshInterval, reloadCount]);

  const reload = useCallback(() => setReloadCount((n) => n + 1), []);

  return { ...state, reload };
}

export const TIME_RANGE_OPTIONS = [
  { value: "short_term", label: "Last 4 weeks", short: "4W" },
  { value: "medium_term", label: "Last 6 months", short: "6M" },
  { value: "long_term", label: "Last 12 months", short: "1Y" },
];

export const DEFAULT_TIME_RANGE = "long_term";

export const endpoints = {
  profile: "/api/spotify/profile",
  nowPlaying: "/api/spotify/currently-playing",
  recent: "/api/spotify/recent?limit=50",
  artists: (range) => `/api/spotify/artists?time_range=${range}`,
  tracks: (range) => `/api/spotify/tracks?time_range=${range}`,
};
