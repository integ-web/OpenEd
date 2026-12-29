import { describe, expect, it } from "vitest";
import { DEFAULT_APP_ROUTE, sanitizeRedirectTarget } from "./authRedirects";

describe("sanitizeRedirectTarget", () => {
  it("allows same-origin course paths", () => {
    expect(sanitizeRedirectTarget("/learn/courses/fme")).toBe("/learn/courses/fme");
    expect(sanitizeRedirectTarget("/learn/courses/fme/course/dashboard")).toBe("/learn/courses/fme/course/dashboard");
    expect(sanitizeRedirectTarget("/capstone/brief")).toBe("/capstone/brief");
  });

  it("falls back to the FME course for root, auth, external, or missing targets", () => {
    expect(sanitizeRedirectTarget("/")).toBe(DEFAULT_APP_ROUTE);
    expect(sanitizeRedirectTarget("/login")).toBe(DEFAULT_APP_ROUTE);
    expect(sanitizeRedirectTarget("/signup")).toBe(DEFAULT_APP_ROUTE);
    expect(sanitizeRedirectTarget("//evil.example")).toBe(DEFAULT_APP_ROUTE);
    expect(sanitizeRedirectTarget("https://evil.example")).toBe(DEFAULT_APP_ROUTE);
    expect(sanitizeRedirectTarget(undefined)).toBe(DEFAULT_APP_ROUTE);
  });
});
