/**
 * The Rain Homestay backend (the "rain backend" project). Server-side only.
 * Set RAIN_API_URL in .env.local, for example http://localhost:4000 or https://api.rainhomestaykochi.com
 */
export const backendUrl = (process.env.RAIN_API_URL || "").replace(/\/$/, "");

export function forwardedFor(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const real = request.headers.get("x-real-ip");
  return (forwarded?.split(",")[0] || real || "").trim();
}
