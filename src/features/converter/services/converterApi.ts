import type {
  ApiErrorResponse,
  CreatePlaylistRequest,
  CreatePlaylistResponse,
  MatchRequest,
  MatchResponse,
  ParseResponse,
  SearchResponse,
} from "@/types/api";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const requestJson = async <T>(input: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(input, init);
  const body = (await response.json().catch(() => null)) as T | ApiErrorResponse | null;

  if (!response.ok) {
    const message = body && typeof body === "object" && "error" in body ? body.error : "Erro inesperado. Tente novamente.";
    throw new ApiError(response.status, message);
  }
  return body as T;
};

const postJson = <T>(url: string, payload: unknown, signal?: AbortSignal) =>
  requestJson<T>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

export const parseSetlist = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return requestJson<ParseResponse>("/api/parse", { method: "POST", body: formData });
};

export const matchTracks = (payload: MatchRequest, signal?: AbortSignal) =>
  postJson<MatchResponse>("/api/match", payload, signal);

export const searchTracks = (query: string, signal?: AbortSignal) =>
  requestJson<SearchResponse>(`/api/search?${new URLSearchParams({ q: query })}`, { signal });

export const createPlaylist = (payload: CreatePlaylistRequest) =>
  postJson<CreatePlaylistResponse>("/api/playlist", payload);
