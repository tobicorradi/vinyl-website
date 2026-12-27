import { readFile } from "node:fs/promises";
import { z } from "zod";
import { artworkLink } from "./artwork-link";
import type { Item } from "./model";

export function applyArtwork(rows: Item[], data: unknown): Item[] {
  const links = z.record(z.string(), z.unknown()).parse(data);
  return rows.map((x) => {
    const entry = artworkLink.safeParse(links[x.id]);
    if (!entry.success || x.locked || x.selected) return x;
    const key = "preview-" + x.id;
    return {
      ...x,
      selected: key,
      candidates: [
        {
          ...entry.data,
          key,
          title: x.album,
          at: 0,
          confidence: 0,
          evidence: [],
        },
      ],
    };
  });
}
export async function preview(rows: Item[]) {
  try {
    return applyArtwork(
      rows,
      JSON.parse(
        await readFile(process.cwd() + "/private/artwork.json", "utf8"),
      ),
    );
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return rows;
    throw e;
  }
}

export async function remoteArtwork(rows: Item[]) {
  try {
    const manifest = await readFile(
      process.cwd() + "/private/artwork.json",
      "utf8",
    );
    const links = JSON.parse(
      manifest.replaceAll(
        /"\/tapas\/([a-f0-9-]{36})"/g,
        '"https://coverartarchive.org/release-group/$1/front-500"',
      ),
    );
    return applyArtwork(rows, links);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return rows;
    throw error;
  }
}
