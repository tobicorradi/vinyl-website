// @vitest-environment jsdom
import { render, fireEvent } from "@testing-library/react";
import { it, expect } from "vitest";
import { Cover } from "../components/cover";
it("replaces a failed cover with the typographic print", () => {
  const x = {
    id: "test",
    album: "Nubes",
    coverTitle: "Nubes",
    artist: "Dúo",
    sortArtist: "Dúo",
    releaseYear: null,
    editionYear: null,
    shelfPosition: 2,
    inventoryNumber: 4,
    format: "Vinyl",
    notes: null,
    photo: null,
    position: null,
    sourceFile: null,
    selected: "m1",
    candidates: [
      {
        key: "m1",
        image: "https://coverartarchive.org/release/test/front-500",
        title: "Nubes",
        source: "",
        evidence: [],
        confidence: 90,
        at: 1,
      },
    ],
  };
  const { container } = render(<Cover x={x} />);
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("svg")?.textContent).toContain("NUBES");
});
