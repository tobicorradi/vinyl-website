import { readFile } from "node:fs/promises";
import { albumKey, type Item } from "./model";
import { referenceTracklist } from "./tracklist";

async function catalogAt(path: string): Promise<Record<string, unknown>> {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }
}

export async function localTracklists(rows: Item[]) {
  const [reviewed, musicBrainz, apple] = await Promise.all([
    catalogAt("private/track-reviewed.json"),
    catalogAt("private/track-catalog.json"),
    catalogAt("private/track-apple.json"),
  ]);
  return rows.map((row) => {
    const key = albumKey(row);
    const reference = referenceTracklist.safeParse(
      reviewed[key] ?? musicBrainz[key] ?? apple[key],
    );
    return reference.success
      ? { ...row, reference_tracklist: reference.data }
      : row;
  });
}
