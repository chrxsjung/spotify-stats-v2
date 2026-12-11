// derived stats. spotify has no play counts, so everything here is computed from
// rankings (top 50 lists) and the last 50 plays

function average(values) {
  return values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;
}

// ranks genres by how many top artists list them; first-seen order would just echo the #1 artist
export function countGenres(artists = []) {
  const counts = new Map();
  for (const artist of artists) {
    for (const genre of artist.genres) {
      counts.set(genre, (counts.get(genre) ?? 0) + 1);
    }
  }
  return [...counts]
    .map(([name, count]) => ({ name, count, share: count / artists.length }))
    .sort((a, b) => b.count - a.count);
}

export function mainstreamScore(tracks = []) {
  const score = average(tracks.map((t) => t.popularity).filter(Number.isFinite));
  if (score === null) return null;

  const rounded = Math.round(score);
  const label =
    rounded >= 70 ? "Chart regular" :
    rounded >= 50 ? "Crowd pleaser" :
    rounded >= 30 ? "Off the beaten path" :
    "Deep-cut digger";
  return { score: rounded, label };
}

export function decadeBreakdown(tracks = []) {
  const counts = new Map();
  for (const track of tracks) {
    const year = parseInt(track.album.releaseDate?.slice(0, 4), 10);
    if (!year) continue;
    const decade = Math.floor(year / 10) * 10;
    counts.set(decade, (counts.get(decade) ?? 0) + 1);
  }

  const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
  return [...counts]
    .map(([decade, count]) => ({ decade, label: `${decade}s`, count, share: count / total }))
    .sort((a, b) => a.decade - b.decade);
}

export function trackFacts(tracks = []) {
  if (!tracks.length) return null;
  const years = tracks
    .map((t) => parseInt(t.album.releaseDate?.slice(0, 4), 10))
    .filter(Boolean);

  return {
    explicitShare: tracks.filter((t) => t.explicit).length / tracks.length,
    averageDurationMs: average(tracks.map((t) => t.durationMs)),
    averageYear: years.length ? Math.round(average(years)) : null,
  };
}

// the artist who shows up most often as lead artist across your top tracks
export function artistLoyalty(tracks = []) {
  const counts = new Map();
  for (const track of tracks) {
    const lead = track.artists[0];
    if (!lead) continue;
    const entry = counts.get(lead.id) ?? { artist: lead, count: 0 };
    entry.count += 1;
    counts.set(lead.id, entry);
  }

  let top = null;
  for (const entry of counts.values()) {
    if (!top || entry.count > top.count) top = entry;
  }
  return top && { ...top, total: tracks.length, uniqueArtists: counts.size };
}

// smaller rank shifts are just week-to-week noise
const MIN_RANK_CHANGE = 5;
const FALLING_POOL = 25;

// change is null when the artist is missing from the other list entirely;
// those entries go first because they're the strongest signal
function sortByChange(a, b) {
  if ((a.change === null) !== (b.change === null)) return a.change === null ? -1 : 1;
  return a.change === null ? a.rank - b.rank : b.change - a.change;
}

// artists you play far more in the last 4 weeks than across the past 12 months
export function risingArtists(recent = [], longer = [], limit = 5) {
  const longRank = new Map(longer.map((artist, index) => [artist.id, index]));

  return recent
    .map((artist, rank) => {
      const previous = longRank.get(artist.id);
      return { artist, rank, change: previous === undefined ? null : previous - rank };
    })
    .filter((entry) => entry.change === null || entry.change >= MIN_RANK_CHANGE)
    .sort(sortByChange)
    .slice(0, limit);
}

// the mirror image: year-long favorites that have dropped or vanished from the last 4 weeks.
// only the top of the yearly list is considered, since dropping out of #48 means little
export function fallingArtists(recent = [], longer = [], limit = 5) {
  const recentRank = new Map(recent.map((artist, index) => [artist.id, index]));

  return longer
    .slice(0, FALLING_POOL)
    .map((artist, rank) => {
      const current = recentRank.get(artist.id);
      return { artist, rank, change: current === undefined ? null : current - rank };
    })
    .filter((entry) => entry.change === null || entry.change >= MIN_RANK_CHANGE)
    .sort(sortByChange)
    .slice(0, limit);
}

export function listeningClock(items = []) {
  const hours = Array.from({ length: 24 }, () => 0);
  for (const item of items) {
    hours[new Date(item.playedAt).getHours()] += 1;
  }
  const max = Math.max(...hours);
  return { hours, max, peakHour: max > 0 ? hours.indexOf(max) : null };
}

export function listenerType(hour) {
  if (hour === null) return null;
  if (hour >= 22 || hour < 5) return { label: "Night owl", description: "Your music comes alive after dark." };
  if (hour < 10) return { label: "Early bird", description: "You start the day with a soundtrack." };
  if (hour < 18) return { label: "Daytime listener", description: "Music keeps your day moving." };
  return { label: "Evening unwinder", description: "You save your listening for the evening." };
}

export function recentSummary(items = []) {
  if (!items.length) return null;
  const times = items.map((item) => new Date(item.playedAt).getTime());
  const artistIds = new Set(items.flatMap((item) => item.track.artists.map((a) => a.id)));

  return {
    minutes: Math.round(items.reduce((sum, item) => sum + item.track.durationMs, 0) / 60000),
    uniqueArtists: artistIds.size,
    spanMs: Math.max(...times) - Math.min(...times),
  };
}
