import { errorResponse, getSpotifyPlatform, platformErrorResponse, unauthorizedResponse } from "@/lib/api/responses";
import { parseCreatePlaylistRequest } from "@/lib/api/validation";
import type { CreatePlaylistResponse } from "@/types/api";

export const POST = async (request: Request) => {
  const platform = await getSpotifyPlatform();
  if (!platform) return unauthorizedResponse();

  const body = parseCreatePlaylistRequest(await request.json().catch(() => null));
  if (!body) return errorResponse(400, "Dados da playlist inválidos.");

  try {
    const playlist = await platform.createPlaylist({
      name: body.name,
      description: body.description,
      isPublic: body.isPublic,
    });
    await platform.addTracks(playlist.id, body.trackUris);

    return Response.json(
      { ...playlist, trackCount: body.trackUris.length } satisfies CreatePlaylistResponse,
      { status: 201 },
    );
  } catch (error) {
    return platformErrorResponse(error);
  }
};
