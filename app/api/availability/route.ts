import { backendUrl } from "@/lib/backend";

/** Booked and closed nights, from the backend. Never cached: the owner can change them any time. */
export async function GET() {
  if (!backendUrl) return Response.json({ unavailable: [], connected: false });
  try {
    const response = await fetch(`${backendUrl}/api/availability`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Backend answered ${response.status}`);
    const payload = (await response.json()) as { unavailable?: string[] };
    return Response.json(
      { unavailable: payload.unavailable ?? [], connected: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ unavailable: [], connected: false }, { headers: { "Cache-Control": "no-store" } });
  }
}
