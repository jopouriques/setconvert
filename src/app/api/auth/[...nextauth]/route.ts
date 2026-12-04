import type { NextRequest } from "next/server";
import { handlers } from "@/auth";

type AuthHandler = (request: NextRequest) => Promise<Response>;

// NextURL rewrites loopback hosts such as 127.0.0.1 to "localhost", but Spotify only accepts
// 127.0.0.1 as a local redirect URI. Auth.js derives the OAuth redirect_uri from the request URL,
// so it receives a plain Request that keeps the Host header the browser actually used.
const withRequestHost =
  (handler: AuthHandler): AuthHandler =>
  async (request) => {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    if (!host) return handler(request);

    const url = new URL(request.nextUrl.href);
    url.host = host;

    const hasBody = request.method !== "GET" && request.method !== "HEAD";
    const forwarded = new Request(url, {
      method: request.method,
      headers: request.headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
    });
    Object.defineProperty(forwarded, "nextUrl", { value: url });

    return handler(forwarded as unknown as NextRequest);
  };

export const GET = withRequestHost(handlers.GET);
export const POST = withRequestHost(handlers.POST);
