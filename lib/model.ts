import { z } from "zod";
import { artworkLink } from "./artwork-link";
const num = z.number().int().positive(),
  str = z.string().min(1);
export const copy = z.object({
  id: str.regex(/^[\w-]+$/),
  inventoryNumber: num,
  shelfPosition: num,
  artist: str,
  sortArtist: str,
  album: str,
  coverTitle: str,
  releaseYear: num.nullable(),
  editionYear: num.nullable(),
  photo: num.nullable(),
  position: num.nullable(),
  sourceFile: str.nullable(),
  format: str,
  notes: z.string().nullable(),
});
export const seed = z
  .array(copy.strict())
  .min(1)
  .superRefine((rows, ctx) => {
    for (const field of ["id", "inventoryNumber", "shelfPosition"] as const) {
      const seen = new Set();
      rows.forEach((r, i) => {
        if (seen.has(r[field]))
          ctx.addIssue({
            code: "custom",
            path: [i, field],
            message: "Valor repetido",
          });
        seen.add(r[field]);
      });
    }
  });
export const candidate = z.object({
  key: str,
  source: z.union([
    z
      .string()
      .regex(
        /^https:\/\/(www\.discogs\.com\/release\/\d+|musicbrainz\.org\/release\/[\da-f-]+)$/,
      ),
    artworkLink.shape.source,
  ]),
  image: z
    .union([
      z
        .string()
        .regex(
          /^https:\/\/(i\.discogs\.com\/|coverartarchive\.org\/release\/)/,
        ),
      artworkLink.shape.image,
    ])
    .nullable(),
  title: str,
  confidence: z.number(),
  evidence: z.array(str),
  at: z.number(),
  genre: z.string().optional(),
});
export type Candidate = z.infer<typeof candidate>;
export const item = copy.extend({
  item_id: str.optional(),
  version: z.union([str, z.date().transform((d) => d.toISOString())]).nullish(),
  added: z.union([str, z.date().transform((d) => d.toISOString())]).optional(),
  genre: str.nullish(),
  details: z.record(str, z.union([str, num])).optional(),
  tracks: z.record(str, z.array(str)).nullish(),
  candidates: z.array(candidate).nullish(),
  selected: str.nullish(),
  locked: z.boolean().nullish(),
  status: str.nullish(),
});
export type Item = z.infer<typeof item>;
export const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export const compare = new Intl.Collator("es-AR", {
  sensitivity: "base",
  numeric: true,
}).compare;
export const art = (x: Item) => x.candidates?.find((c) => c.key === x.selected);
export const decade = (x: Item) =>
  x.releaseYear ? String(Math.floor(x.releaseYear / 10) * 10) : "Sin confirmar";
export const albumKey = (x: Item) => JSON.stringify([x.artist, x.album]);
export const genre = (x: Item) => x.genre || art(x)?.genre || "Sin género";
export const orders = [
  "Estante",
  "Artista",
  "Título",
  "Año",
  "Últimos agregados",
];
export const empty = { artist: "", genre: "", decade: "", missing: "" };
export const initial = {
  ...empty,
  q: "",
  sort: orders[0],
  size: 205,
  list: false,
  light: true,
};
export type View = typeof initial;
const searchIndex = new WeakMap<Item, string>();
function indexed(x: Item) {
  const cached = searchIndex.get(x);
  if (cached) return cached;
  const value = normalize([x.artist, x.album, x.coverTitle].join(" "));
  searchIndex.set(x, value);
  return value;
}
export function filter(rows: Item[], v: View) {
  const q = normalize(v.q);
  return rows
    .filter(
      (x) =>
        (!q || indexed(x).includes(q) || String(x.shelfPosition) === q) &&
        (!v.artist || x.artist === v.artist) &&
        (!v.genre || genre(x) === v.genre) &&
        (!v.decade || decade(x) === v.decade) &&
        (!v.missing ||
          {
            "Sin tapa": !art(x)?.image,
            "Sin año": !x.releaseYear,
            "Sin año de edición": !x.editionYear,
            "Para revisar": x.status === "review" || x.status === "failed",
          }[v.missing]),
    )
    .sort((a, b) => {
      const title = compare(a.album, b.album);
      return (
        (
          {
            Artista: compare(a.sortArtist, b.sortArtist) || title,
            Título: title,
            Año: (a.releaseYear ?? 9999) - (b.releaseYear ?? 9999),
            "Últimos agregados":
              compare(b.added ?? "", a.added ?? "") ||
              b.inventoryNumber - a.inventoryNumber,
          } as Record<string, number>
        )[v.sort] || a.shelfPosition - b.shelfPosition
      );
    });
}
