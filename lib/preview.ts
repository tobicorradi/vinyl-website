import { readFile } from "node:fs/promises";
import { z } from "zod";
import type { Item } from "./model";

const link = z.object({
  source: z.url({
    protocol: /^https$/,
    hostname:
      /^(www\.deezer\.com|musicbrainz\.org|assai\.co\.uk|abreustore\.com\.br|www\.ebay\.com|shop\.umusic\.com\.au|www\.exitmusicrecords\.com\.ar)$/,
  }),
  image: z.union([
    z
      .string()
      .regex(
        /^https:\/\/coverartarchive\.org\/release-group\/[a-f0-9-]{36}\/front-500$/,
      ),
    z.string().regex(/^\/tapas\/[a-f0-9-]{36}$/),
    z.url({
      protocol: /^https$/,
      hostname:
        /^(cdn-images\.dzcdn\.net|assai\.co\.uk|acdn-us\.mitiendanube\.com|i\.ebayimg\.com|shop\.umusic\.com\.au)$/,
    }),
  ]),
});
export function applyArtwork(rows: Item[], data: unknown): Item[] {
  const links = z.record(z.string(), z.unknown()).parse(data);
  return rows.map((x) => {
    const entry = link.safeParse(links[x.id]);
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
