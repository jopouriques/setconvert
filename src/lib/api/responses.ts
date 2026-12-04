import { auth } from "@/auth";
import { SpotifyApiError, SpotifyPlatform } from "@/lib/platforms/spotify/SpotifyPlatform";
import type { ApiErrorResponse } from "@/types/api";

export const errorResponse = (status: number, error: string) =>
  Response.json({ error } satisfies ApiErrorResponse, { status });

export const getSpotifyPlatform = async (): Promise<SpotifyPlatform | null> => {
  const session = await auth();
  if (!session?.accessToken || session.error) return null;
  return new SpotifyPlatform(session.accessToken);
};

export const unauthorizedResponse = () => errorResponse(401, "Conecte sua conta do Spotify para continuar.");

export const platformErrorResponse = (error: unknown) => {
  if (error instanceof SpotifyApiError) {
    if (error.status === 401) return unauthorizedResponse();
    if (error.status === 403) {
      return errorResponse(
        403,
        "O Spotify recusou a requisição. Se o app está em Development Mode, confirme que sua conta foi adicionada em User Management no dashboard.",
      );
    }
    if (error.status === 429) return errorResponse(429, "Limite de requisições do Spotify atingido. Tente novamente em instantes.");
    return errorResponse(502, `Erro do Spotify: ${error.message}`);
  }

  console.error(error);
  return errorResponse(500, "Erro inesperado. Tente novamente.");
};
