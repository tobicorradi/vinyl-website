import { createHmac, timingSafeEqual } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { seed } from "./model";
import { applyArtwork } from "./preview";

export const cookieName = "__Host-library";
export const lifetime = 60 * 60 * 24 * 30;
export function snapshotEnabled() {
  return (
    !process.env.SUPABASE_URL &&
    !process.env.SUPABASE_PUBLISHABLE_KEY &&
    !!process.env.LIBRARY_SNAPSHOT &&
    (process.env.LIBRARY_PASSWORD?.length ?? 0) >= 24
  );
}
function digest(value: string) {
  return createHmac("sha256", process.env.LIBRARY_PASSWORD!)
    .update(value)
    .digest();
}
export function checkPassword(input: string) {
  return (
    snapshotEnabled() &&
    timingSafeEqual(
      digest("password:" + input),
      digest("password:" + process.env.LIBRARY_PASSWORD),
    )
  );
}
export function issueSession() {
  const expires = Date.now() + lifetime * 1000;
  return expires + "." + digest("session:" + expires).toString("hex");
}
export function validSession(value = "") {
  if (!snapshotEnabled() || !/^\d{13}\.[0-9a-f]{64}$/.test(value)) return false;
  const [expires, signature] = value.split(".");
  return (
    Number(expires) > Date.now() &&
    timingSafeEqual(digest("session:" + expires), Buffer.from(signature, "hex"))
  );
}
export function snapshotRows() {
  const data = JSON.parse(
    gunzipSync(Buffer.from(process.env.LIBRARY_SNAPSHOT!, "base64"), {
      maxOutputLength: 2_000_000,
    }).toString("utf8"),
  );
  return applyArtwork(seed.parse(data.rows), data.links);
}
