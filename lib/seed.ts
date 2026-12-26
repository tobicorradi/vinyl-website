import { readFile } from "node:fs/promises";
import { seed } from "./model";
export async function readSeed() {
  return seed.parse(
    JSON.parse(await readFile(process.cwd() + "/Vinilos.json", "utf8")),
  );
}
