import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

// Installation metadata can be fetched without the browser's sign-in credentials.
const installAssets = new Set([
  "/manifest.webmanifest", "/favicon.ico", "/kaikou.svg", "/kaikou-apple.png",
  "/kaikou-192.png", "/kaikou-512.png", "/kaikou-maskable.png"
]);

// Include static chunks because the client bundle contains the lessons.
export function proxy(request: Request) {
  if ((request.method === "GET" || request.method === "HEAD") && installAssets.has(new URL(request.url).pathname)) {
    return NextResponse.next();
  }
  const password = process.env.STUDY_PASSWORD;
  const loopback = /^(localhost|127\.0\.0\.1):\d+$/.test(request.headers.get("host") || "");
  if (loopback && !process.env.VERCEL && !password) return NextResponse.next();
  const headers = { "Cache-Control": "private, no-store" };
  if (!password) return new Response(null, { status: 503, headers });
  const expected = Buffer.from("Basic " + Buffer.from("kaikou:" + password).toString("base64"));
  const actual = Buffer.from(request.headers.get("authorization") || "");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return new Response("Sign in to Kaikou", {
      status: 401, headers: { ...headers, "WWW-Authenticate": 'Basic realm="Kaikou"' }
    });
  }
  return NextResponse.next({ headers });
}
