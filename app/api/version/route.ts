// The version of the app that is online now. The app asks for it when it comes back to the screen
// and reloads itself when it is running an older one.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ v: process.env.NEXT_PUBLIC_BUILD_ID || "dev" }, { headers: { "Cache-Control": "no-store" } });
}
