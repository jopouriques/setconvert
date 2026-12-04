import { errorResponse } from "@/lib/api/responses";
import { parseSetlistFile, SetlistParseError } from "@/lib/parsers";
import type { ParseResponse } from "@/types/api";

const MAX_FILE_SIZE_BYTES = 1024 * 1024;

export const POST = async (request: Request) => {
  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!(file instanceof File)) return errorResponse(400, "Envie um arquivo .txt no campo 'file'.");
  if (file.size === 0) return errorResponse(400, "O arquivo está vazio.");
  if (file.size > MAX_FILE_SIZE_BYTES) return errorResponse(413, "O arquivo deve ter no máximo 1 MB.");

  try {
    const parsed = parseSetlistFile(new Uint8Array(await file.arrayBuffer()));
    return Response.json(parsed satisfies ParseResponse);
  } catch (error) {
    if (error instanceof SetlistParseError) return errorResponse(422, error.message);
    throw error;
  }
};
