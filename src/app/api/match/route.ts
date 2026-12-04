import { errorResponse, getSpotifyPlatform, platformErrorResponse, unauthorizedResponse } from "@/lib/api/responses";
import { MAX_TRACKS_PER_MATCH_REQUEST, parseMatchRequest } from "@/lib/api/validation";
import { matchTracks } from "@/lib/matching";
import type { MatchResponse } from "@/types/api";

export const POST = async (request: Request) => {
  const platform = await getSpotifyPlatform();
  if (!platform) return unauthorizedResponse();

  const body = parseMatchRequest(await request.json().catch(() => null));
  if (!body) return errorResponse(400, `Envie entre 1 e ${MAX_TRACKS_PER_MATCH_REQUEST} faixas válidas.`);

  try {
    const results = await matchTracks(platform, body.tracks);
    return Response.json({ results } satisfies MatchResponse);
  } catch (error) {
    return platformErrorResponse(error);
  }
};
