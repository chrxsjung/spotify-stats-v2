import { slimProfile, spotifyRoute } from "@/lib/spotify-server";

export default spotifyRoute(async (req, res, spotify) => {
  const data = await spotify("/me");
  return res.status(200).json(slimProfile(data));
});
