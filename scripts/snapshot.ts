import { readFile, mkdir, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { randomBytes } from "node:crypto";
import { readSeed } from "../lib/seed";
import { applyArtwork } from "../lib/preview";
async function prepare() {
  const rows = await readSeed();
  await mkdir("private", { recursive: true, mode: 0o700 });
  const manifest = await readFile("private/artwork.json", "utf8").catch((e) => {
    if (e.code === "ENOENT") return "{}";
    throw e;
  });
  const links = JSON.parse(
    manifest.replaceAll(
      /"\/tapas\/([a-f0-9-]{36})"/g,
      '"https://coverartarchive.org/release-group/$1/front-500"',
    ),
  );
  const selected = applyArtwork(rows, links).filter((x) => x.selected).length;
  const data = gzipSync(JSON.stringify({ rows, links })).toString("base64");
  await writeFile("private/snapshot.txt", data, { mode: 0o600 });
  await writeFile("private/access.txt", randomBytes(24).toString("base64url"), {
    flag: "wx",
    mode: 0o600,
  }).catch((e) => {
    if (e.code !== "EEXIST") throw e;
  });
  console.log({ copies: rows.length, selected, bytes: data.length });
}
prepare().catch(() => {
  console.error("Revisá los archivos privados.");
  process.exitCode = 1;
});
