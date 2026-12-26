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
it("keeps the login route available and uses an independent session secret", () => {
  vi.stubEnv("SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
  vi.stubEnv("LIBRARY_PASSWORD", "short");
  vi.stubEnv("LIBRARY_SNAPSHOT", "test");
  vi.stubEnv("LIBRARY_SESSION_SECRET", "");
  expect(snapshotEnabled()).toBe(true);
  expect(checkPassword("short")).toBe(false);
  vi.stubEnv("LIBRARY_SESSION_SECRET", "synthetic-session-key".repeat(2));
  vi.stubEnv("LIBRARY_PASSWORD", "");
  expect(checkPassword("")).toBe(false);
  const key = "test-only-abc";
  vi.stubEnv("LIBRARY_PASSWORD", key);
  expect(checkPassword("wrong")).toBe(false);
  expect(checkPassword(key)).toBe(true);
  vi.useFakeTimers();
  const token = issueSession();
  expect(validSession(token)).toBe(true);
  vi.stubEnv("LIBRARY_PASSWORD", "updated");
  expect(validSession(token)).toBe(false);
  vi.stubEnv("LIBRARY_PASSWORD", key);
  expect(validSession()).toBe(false);
  expect(validSession("0" + token)).toBe(false);
  vi.setSystemTime(Date.now() + lifetime * 1000 + 1);
  expect(validSession(token)).toBe(false);
  vi.stubEnv("SUPABASE_URL", "https://example.org");
  expect(snapshotEnabled()).toBe(false);
});
