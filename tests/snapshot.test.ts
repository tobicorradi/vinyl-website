import { afterEach, expect, it, vi } from "vitest";
import {
  checkPassword,
  issueSession,
  validSession,
  lifetime,
  snapshotEnabled,
} from "../lib/snapshot";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});
it("requires an explicit private snapshot and a strong secret", () => {
  vi.stubEnv("SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
  vi.stubEnv("LIBRARY_PASSWORD", "short");
  vi.stubEnv("LIBRARY_SNAPSHOT", "test");
  expect(snapshotEnabled()).toBe(false);
  const key = "test-only-abc".repeat(3);
  vi.stubEnv("LIBRARY_PASSWORD", key);
  expect(checkPassword("wrong")).toBe(false);
  expect(checkPassword(key)).toBe(true);
  vi.useFakeTimers();
  const token = issueSession();
  expect(validSession(token)).toBe(true);
  expect(validSession()).toBe(false);
  expect(validSession("0" + token)).toBe(false);
  vi.setSystemTime(Date.now() + lifetime * 1000 + 1);
  expect(validSession(token)).toBe(false);
  vi.stubEnv("SUPABASE_URL", "https://example.org");
  expect(snapshotEnabled()).toBe(false);
});
