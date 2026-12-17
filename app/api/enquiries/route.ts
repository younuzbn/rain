import { backendUrl, forwardedFor } from "@/lib/backend";
import { parseEnquiry, quoteStay } from "@/lib/stay";

/**
 * Checks a stay request, then sends it to the backend, which holds the nights
 * and alerts the owner's phone. Without RAIN_API_URL it only prices the stay.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the request as JSON." }, { status: 400 });
  }

  const parsed = parseEnquiry(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  if (!backendUrl) {
    const quote = quoteStay(parsed.value);
    return Response.json({ id: `RH-${Date.now().toString(36).toUpperCase()}`, status: "received", quote, stored: false });
  }

  try {
    const ip = forwardedFor(request);
    const response = await fetch(`${backendUrl}/api/bookings`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(ip ? { "x-forwarded-for": ip } : {}) },
      body: JSON.stringify(parsed.value),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const payload = (await response.json()) as Record<string, unknown>;
    if (!response.ok) {
      return Response.json(
        { error: payload.error || "The request could not be sent. Try again.", code: payload.code },
        { status: response.status },
      );
    }
    return Response.json({ ...payload, stored: true }, { status: 201 });
  } catch {
    return Response.json(
      { error: "The booking server could not be reached. Try again, or WhatsApp the host." },
      { status: 502 },
    );
  }
}
