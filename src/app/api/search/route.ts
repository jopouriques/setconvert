import { errorResponse, getSpotifyPlatform, platformErrorResponse, unauthorizedResponse } from "@/lib/api/responses";
import type { SearchResponse } from "@/types/api";

const MAX_QUERY_LENGTH = 200;

export const GET = async (request: Request) => {
  const platform = await getSpotifyPlatform();
  if (!platform) return unauthorizedResponse();

  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query || query.length > MAX_QUERY_LENGTH) return errorResponse(400, "Informe um termo de busca válido.");

  try {
    const tracks = await platform.searchTracks(query);
    return Response.json({ tracks } satisfies SearchResponse);
  } catch (error) {
    return platformErrorResponse(error);
  }
};
