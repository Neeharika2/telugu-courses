import "server-only";
import { getCurrentUser } from "./auth";

export function jsonError(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin fetches from some browsers omit it.
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Checks a JSON API call comes from this site and an admin. */
export async function adminApiGuard(request: Request) {
  if (!sameOrigin(request)) {
    return { error: jsonError(403, "Cross-site request refused") };
  }
  const user = await getCurrentUser();
  if (!user) return { error: jsonError(401, "Sign in again to upload") };
  if (user.role !== "admin") {
    return { error: jsonError(403, "Only admins can upload videos") };
  }
  return { user };
}

export async function readJson(request: Request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
