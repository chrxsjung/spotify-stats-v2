import { parseTimeRange, slimArtist, spotifyRoute } from "@/lib/spotify-server";

export default spotifyRoute(async (req, res, spotify) => {
  const timeRange = parseTimeRange(req.query.time_range);
  if (!timeRange) {
    return res.status(400).json({ error: "Invalid time_range parameter" });
  }

  const data = await spotify(`/me/top/artists?time_range=${timeRange}&limit=50`);
  return res.status(200).json({ items: data.items.map(slimArtist) });
});
