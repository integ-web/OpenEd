export const DEFAULT_APP_ROUTE = "/learn/courses/fme";

export function sanitizeRedirectTarget(target: unknown, fallback = DEFAULT_APP_ROUTE) {
  if (typeof target !== "string") return fallback;
  if (!target.startsWith("/") || target.startsWith("//")) return fallback;
  if (target === "/" || target === "/login" || target === "/signup") return fallback;
  return target;
}
