import { z } from "zod";

export const artworkLink = z.object({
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
