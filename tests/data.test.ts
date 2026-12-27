import { it, expect, vi } from "vitest";
import { filter, initial, matchingTracks, seed, type Item } from "../lib/model";
import {
  decide,
  rank,
  lookup,
  protectedMatch,
  request,
} from "../lib/providers";
export const fake: Item = {
  id: "test-1",
  artist: "Artista",
  sortArtist: "Artista",
  album: "Clouds",
  coverTitle: "Núbes",
  shelfPosition: 2,
  inventoryNumber: 3,
  photo: null,
  position: null,
  sourceFile: null,
  notes: "private",
  format: "Vinyl",
  editionYear: null,
  releaseYear: 1982,
};
it("validates duplicates and allows blank notes", () => {
  expect(seed.safeParse([fake, fake]).success).toBe(false);
  expect(seed.parse([{ ...fake, notes: "" }])[0].notes).toBe("");
});
it("matches either title and preserves order", () => {
  const rows = [
    fake,
    {
      ...fake,
      id: "test-2",
      shelfPosition: 1,
      album: "AAA",
      releaseYear: null,
    },
  ];
  expect(filter(rows, { ...initial, q: "nubes" })).toHaveLength(2);
  expect(filter(rows, { ...initial, q: "Clouds", decade: "1980" })).toEqual([
    fake,
  ]);
  expect(filter(rows, { ...initial, sort: "Título" })[0].id).toEqual("test-2");
  expect(rows[0].shelfPosition).toBe(2);
});
it("handles ambiguity, unavailable cover, and protected overrides", () => {
  const c = {
    key: "d1",
    source: "https://www.discogs.com/release/1",
    image: "https://i.discogs.com/image",
    title: "Nubes",
    at: 1,
    ...rank(fake, "artista", "nubes", 1982),
  };
  expect(decide([c, c]).selected).toBe(c.key);
  expect(decide([c, { ...c, key: "d2" }]).status).toBe("review");
  expect(decide([{ ...c, image: null }]).selected).toBeNull();
  expect(protectedMatch({ ...fake, status: "manual" })).toBe(true);
  expect(protectedMatch({ ...fake, locked: true })).toBe(true);
});
it("handles offline, timeout and retry-after without leaking private fields", async () => {
  vi.stubEnv("METADATA_CONTACT", "test@example.org");
  vi.stubEnv("DISCOGS_TOKEN", "");
  const fetch = vi
    .fn()
    .mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"))
    .mockRejectedValueOnce(Error("offline"))
    .mockResolvedValue(
      new Response("", { status: 429, headers: { "Retry-After": "65" } }),
    );
  vi.stubGlobal("fetch", fetch);
  try {
    await expect(lookup(fake)).rejects.toThrow();
    expect(JSON.stringify(fetch.mock.calls)).not.toContain("private");
    await expect(request("https://example.org")).rejects.toThrow();
    await expect(request("https://example.org")).rejects.toThrow("Esperá");
    expect(fetch).toHaveBeenCalledTimes(3);
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
it("uses preview artwork by stable copy key without overwriting selections", async () => {
  const { applyArtwork } = await import("../lib/preview");
  const match = {
    source: "https://www.deezer.com/album/1",
    image: "https://cdn-images.dzcdn.net/images/cover/example/500x500.jpg",
  };
  const data = { [fake.id]: match };
  const [row] = applyArtwork([fake], data);
  expect(row.candidates?.[0].image).toBe(match.image);
  expect(row.editionYear).toBeNull();
  expect(
    applyArtwork([{ ...fake, locked: true }], data)[0].selected,
  ).toBeUndefined();
  expect(
    applyArtwork([{ ...fake, selected: "manual" }], data)[0].selected,
  ).toBe("manual");
  expect(
    applyArtwork([fake], {
      [fake.id]: { ...match, image: "https://example.org/other" },
    })[0].selected,
  ).toBeUndefined();
});

it("finds partial song titles regardless of case, word order or accents", () => {
  const copy = { ...fake, trackTitles: ["Canción Mínima", "Otra luna"] };
  expect(filter([copy], { ...initial, q: "MINIMA cancion" })).toEqual([copy]);
  expect(matchingTracks(copy, "cancion")).toEqual(["Canción Mínima"]);
  expect(filter([copy], { ...initial, q: "minima luna" })).toEqual([]);
});

it("uses physical-edition tracks ahead of reference tracks", () => {
  const copy = {
    ...fake,
    tracks: { A: ["Canción de la edición"] },
    reference_tracklist: {
      source:
        "https://musicbrainz.org/release/12345678-1234-1234-1234-123456789012",
      groups: [
        { label: "", positions: ["1"], titles: ["Canción de referencia"] },
      ],
    },
  };
  expect(matchingTracks(copy, "edicion")).toEqual(["Canción de la edición"]);
  expect(matchingTracks(copy, "referencia")).toEqual([]);
});
