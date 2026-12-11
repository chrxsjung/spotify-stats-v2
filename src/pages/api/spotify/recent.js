import { slimTrack, spotifyRoute } from "@/lib/spotify-server";

export default spotifyRoute(async (req, res, spotify) => {
  const limit = parseInt(req.query.limit ?? "50", 10);
  if (isNaN(limit) || limit < 1 || limit > 50) {
    return res.status(400).json({ error: "Invalid limit parameter (1-50)" });
  }

  const data = await spotify(`/me/player/recently-played?limit=${limit}`);
  return res.status(200).json({
    items: data.items
      .filter((item) => item.track)
      .map((item) => ({ playedAt: item.played_at, track: slimTrack(item.track) })),
  });
});
