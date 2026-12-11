import { slimTrack, spotifyRoute } from "@/lib/spotify-server";

export default spotifyRoute(async (req, res, spotify) => {
  const data = await spotify("/me/player/currently-playing");

  // podcasts and ads come back with a non-track item, which the ui has no layout for
  if (!data?.item || data.item.type !== "track") {
    return res.status(204).end();
  }

  return res.status(200).json({
    isPlaying: data.is_playing,
    progressMs: data.progress_ms ?? 0,
    track: slimTrack(data.item),
  });
});
