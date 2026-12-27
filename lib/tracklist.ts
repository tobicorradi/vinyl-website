import { z } from "zod";

export const referenceTracklist = z.object({
  source: z
    .string()
    .regex(
      /^https:\/\/(?:musicbrainz\.org\/release\/[a-f0-9-]{36}|music\.apple\.com\/[a-z]{2}\/album\/[^?#]+\/\d+|shop\.umusic\.com\.au\/products\/[a-z0-9-]+|wmg\.jp\/[a-z0-9-]+\/discography\/\d+|rock\.com\.ar\/discos\/[a-z0-9-]+\/|recordsale\.de\/en\/artists\/[a-z0-9-]+\/albums\/[a-z0-9-]+|mychemicalromance\.warnerrecords\.com\/products\/[a-z0-9-]+|www\.acdc\.com\/music\/[a-z0-9-]+\/)$/,
    ),
  groups: z
    .array(
      z
        .object({
          label: z.string(),
          positions: z.array(z.string().min(1)),
          titles: z.array(z.string().trim().min(1)).min(1),
        })
        .refine((group) => group.positions.length === group.titles.length),
    )
    .min(1),
});

export type ReferenceTracklist = z.infer<typeof referenceTracklist>;

export function tracklistSourceName(source: string) {
  const names: Record<string, string> = {
    "musicbrainz.org": "MusicBrainz",
    "music.apple.com": "Apple Music",
    "shop.umusic.com.au": "Universal Music",
    "wmg.jp": "Warner Music",
    "rock.com.ar": "Rock.com.ar",
    "recordsale.de": "Recordsale",
    "mychemicalromance.warnerrecords.com": "Warner Records",
    "www.acdc.com": "AC/DC",
  };
  return names[new URL(source).hostname] ?? "el catálogo de origen";
}
