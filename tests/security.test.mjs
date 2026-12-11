import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { encode } from "next-auth/jwt";
import {
  spotifyRoute,
  parseTimeRange,
  slimArtist,
  slimTrack,
  slimProfile,
  RATE_LIMIT_MAX,
} from "../src/lib/spotify-server.js";
import { safeImageUrl, safeSpotifyUrl } from "../src/lib/url-policy.mjs";

const SECRET = "test-secret-only-used-in-unit-tests-0123456789";
const COOKIE = "next-auth.session-token";

process.env.NEXTAUTH_SECRET = SECRET;
delete process.env.NEXTAUTH_URL;

const realFetch = globalThis.fetch;
let fetchCalls;

function stubFetch(respond) {
  fetchCalls = [];
  globalThis.fetch = async (url, init) => {
    fetchCalls.push({ url, init });
    return respond(url, init);
  };
}

function jsonResponse(status, body) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function sessionCookie(claims) {
  return encode({ token: { sub: "user-1", accessToken: "spotify-access-token", ...claims }, secret: SECRET });
}

function mockReq({ method = "GET", query = {}, cookie, headers = {} } = {}) {
  return {
    method,
    query,
    url: "/api/spotify/test",
    headers: { ...headers, ...(cookie ? { cookie: `${COOKIE}=${cookie}` } : {}) },
    cookies: cookie ? { [COOKIE]: cookie } : {},
  };
}

function mockRes() {
  const res = { statusCode: 200, headers: {}, body: undefined };
  res.status = (code) => ((res.statusCode = code), res);
  res.json = (body) => ((res.body = body), res);
  res.end = () => res;
  res.setHeader = (key, value) => ((res.headers[key.toLowerCase()] = value), res);
  return res;
}

// mirrors the real artists route without the @/ path alias node can't resolve
const artistsRoute = spotifyRoute(async (req, res, spotify) => {
  const timeRange = parseTimeRange(req.query.time_range);
  if (!timeRange) return res.status(400).json({ error: "Invalid time_range parameter" });
  const data = await spotify(`/me/top/artists?time_range=${timeRange}&limit=50`);
  return res.status(200).json({ items: data.items.map(slimArtist) });
});

beforeEach(() => stubFetch(() => jsonResponse(200, { items: [] })));
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("rejects non-GET methods before touching the session or spotify", async () => {
  const res = mockRes();
  await artistsRoute(mockReq({ method: "POST" }), res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.allow, "GET");
  assert.equal(fetchCalls.length, 0);
});

test("rejects requests without a session cookie", async () => {
  const res = mockRes();
  await artistsRoute(mockReq(), res);
  assert.equal(res.statusCode, 401);
  assert.equal(fetchCalls.length, 0);
});

test("rejects a forged or tampered session cookie", async () => {
  const valid = await sessionCookie();
  const tampered = valid.slice(0, -4) + (valid.endsWith("AAAA") ? "BBBB" : "AAAA");
  for (const cookie of [tampered, "eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2R0NNIn0..AAAA.BBBB.CCCC"]) {
    const res = mockRes();
    await artistsRoute(mockReq({ cookie }), res);
    assert.equal(res.statusCode, 401);
  }
  assert.equal(fetchCalls.length, 0);
});

test("a cookie encrypted with a different secret is rejected", async () => {
  const foreign = await encode({ token: { sub: "x", accessToken: "y" }, secret: "some-other-secret-value-xyz" });
  const res = mockRes();
  await artistsRoute(mockReq({ cookie: foreign }), res);
  assert.equal(res.statusCode, 401);
});

test("a malformed bearer authorization header does not crash the route", async () => {
  for (const value of ["Bearer", "Bearer ", "Bearer %%%", "Basic abc"]) {
    const res = mockRes();
    await artistsRoute(mockReq({ headers: { authorization: value } }), res);
    assert.ok([401, 502].includes(res.statusCode), `unexpected ${res.statusCode} for "${value}"`);
  }
  assert.equal(fetchCalls.length, 0);
});

test("only whitelisted time ranges reach spotify, including array and injection attempts", async () => {
  const cookie = await sessionCookie({ sub: "range-user" });
  const attempts = ["forever", "long_term&limit=1000", ["long_term", "short_term"], "../../me/player/play"];
  for (const time_range of attempts) {
    const res = mockRes();
    await artistsRoute(mockReq({ cookie, query: { time_range } }), res);
    assert.equal(res.statusCode, 400);
  }
  assert.equal(fetchCalls.length, 0);
});

test("valid requests only call api.spotify.com and are marked uncacheable", async () => {
  const cookie = await sessionCookie({ sub: "happy-user" });
  const res = mockRes();
  await artistsRoute(mockReq({ cookie, query: { time_range: "short_term" } }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(fetchCalls.length, 1);
  assert.equal(new URL(fetchCalls[0].url).origin, "https://api.spotify.com");
  assert.equal(fetchCalls[0].init.headers.Authorization, "Bearer spotify-access-token");
  assert.equal(res.headers["cache-control"], "private, no-store");
});

test("tokens never appear in api responses", async () => {
  const cookie = await sessionCookie({ sub: "leak-user", refreshToken: "spotify-refresh-token" });
  stubFetch(() => jsonResponse(200, { items: [{ id: "a", name: "A", images: [], external_urls: {} }] }));
  const res = mockRes();
  await artistsRoute(mockReq({ cookie, query: { time_range: "long_term" } }), res);
  const serialized = JSON.stringify(res.body);
  assert.ok(!serialized.includes("spotify-access-token"));
  assert.ok(!serialized.includes("spotify-refresh-token"));
});

test("upstream failures return generic errors without leaking spotify's response", async () => {
  const cookie = await sessionCookie({ sub: "error-user" });
  const originalError = console.error;
  console.error = () => {};
  try {
    const cases = [
      [500, 502],
      [401, 401],
      [403, 403],
      [429, 429],
    ];
    for (const [upstream, expected] of cases) {
      stubFetch(() => jsonResponse(upstream, { error: { message: "internal detail: db-host-17" } }));
      const res = mockRes();
      await artistsRoute(mockReq({ cookie, query: { time_range: "long_term" } }), res);
      assert.equal(res.statusCode, expected);
      assert.ok(!JSON.stringify(res.body).includes("db-host-17"));
    }
  } finally {
    console.error = originalError;
  }
});

test("each user is rate limited after the per-minute ceiling", async () => {
  const cookie = await sessionCookie({ sub: "greedy-user" });
  for (let i = 0; i < RATE_LIMIT_MAX; i++) {
    const res = mockRes();
    await artistsRoute(mockReq({ cookie, query: { time_range: "long_term" } }), res);
    assert.equal(res.statusCode, 200);
  }
  const blocked = mockRes();
  await artistsRoute(mockReq({ cookie, query: { time_range: "long_term" } }), blocked);
  assert.equal(blocked.statusCode, 429);
  assert.ok(Number(blocked.headers["retry-after"]) > 0);
  assert.equal(fetchCalls.length, RATE_LIMIT_MAX);

  const other = mockRes();
  await artistsRoute(mockReq({ cookie: await sessionCookie({ sub: "polite-user" }), query: { time_range: "long_term" } }), other);
  assert.equal(other.statusCode, 200);
});

test("untrusted urls from spotify are dropped before reaching an href or src", () => {
  assert.equal(safeSpotifyUrl("javascript:alert(document.cookie)"), null);
  assert.equal(safeSpotifyUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(safeSpotifyUrl("http://open.spotify.com/artist/1"), null);
  assert.equal(safeSpotifyUrl("https://open.spotify.com.evil.example/artist/1"), null);
  assert.equal(safeSpotifyUrl("https://evil.example/?u=https://open.spotify.com"), null);
  assert.equal(safeSpotifyUrl(undefined), null);
  assert.equal(safeSpotifyUrl("https://open.spotify.com/artist/1"), "https://open.spotify.com/artist/1");

  assert.equal(safeImageUrl("javascript:alert(1)"), null);
  assert.equal(safeImageUrl("http://i.scdn.co/image/abc"), null);
  assert.equal(safeImageUrl("https://evilscdn.co/image/abc"), null);
  assert.equal(safeImageUrl("https://i.scdn.co.evil.example/image/abc"), null);
  assert.equal(safeImageUrl("https://i.scdn.co/image/abc"), "https://i.scdn.co/image/abc");
  assert.equal(safeImageUrl("https://platform-lookaside.fbsbx.com/x"), "https://platform-lookaside.fbsbx.com/x");
});

test("slimmed payloads sanitize every link and image", () => {
  const hostile = {
    id: "1",
    name: "X",
    external_urls: { spotify: "javascript:alert(1)" },
    images: [{ url: "javascript:alert(2)" }, { url: "https://attacker.example/pixel.gif" }],
    album: { name: "A", images: [{ url: "javascript:alert(3)" }] },
    artists: [],
    display_name: "X",
  };
  const artist = slimArtist(hostile);
  const track = slimTrack(hostile);
  const profile = slimProfile(hostile);
  for (const value of [artist.url, artist.image, artist.thumb, track.url, track.album.image, profile.url, profile.image]) {
    assert.equal(value, null);
  }
});
