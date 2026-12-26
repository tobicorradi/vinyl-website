import { it, expect, vi } from "vitest";
import { lookup } from "../lib/providers";
const row = {
  id: "test",
  artist: "Test",
  sortArtist: "Test",
  album: "Sky",
  coverTitle: "Sky",
  shelfPosition: 1,
  inventoryNumber: 1,
  photo: null,
  position: null,
  sourceFile: null,
  notes: "do not send",
  format: "Vinyl",
  editionYear: null,
  releaseYear: 2000,
};
it("checks the archive after an empty Discogs result and keeps credentials on Discogs", async () => {
  vi.stubEnv("METADATA_CONTACT", "test@example.org");
  vi.stubEnv("DISCOGS_TOKEN", "mock");
  const id = "32646c18-0209-469e-a8dc-55c508d5f073";
  const f = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ results: [] }))
    .mockResolvedValueOnce(
      Response.json({
        releases: [
          {
            id,
            title: "Sky",
            date: "2000-02",
            "artist-credit": [{ name: "Test" }],
          },
        ],
      }),
    )
    .mockResolvedValueOnce(Response.json({ images: [{ front: true }] }));
  vi.stubGlobal("fetch", f);
  try {
    const result = await lookup(row);
    expect(result.selected).toBe("m" + id);
    expect(result.candidates[0].image).toContain("front-500");
    expect(JSON.stringify(f.mock.calls)).not.toContain(row.notes);
    expect(JSON.stringify(f.mock.calls.slice(1))).not.toContain("token=");
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
