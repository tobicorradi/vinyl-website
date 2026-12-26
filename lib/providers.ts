import { z } from "zod";
import { candidate, normalize, type Candidate, type Item } from "./model";
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let queue = Promise.resolve(),
  next = 0;
export async function request(url: string, token?: string) {
  const task = queue.then(async () => {
    if (!process.env.METADATA_CONTACT) throw Error("Falta el contacto");
    if (next - Date.now() > 30000)
      throw Error("Esperá antes de volver a intentar");
    await wait(Math.max(0, next - Date.now()));
    next = Date.now() + 1200;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "EstantePrivado/1.0 (" + process.env.METADATA_CONTACT + ")",
        ...(token ? { Authorization: "Discogs token=" + token } : {}),
      },
      signal: AbortSignal.timeout(9000),
      cache: "no-store",
      redirect: url.startsWith("https://coverartarchive.org/")
        ? "follow"
        : "error",
    });
    const retry = res.headers.get("Retry-After");
    if (
      retry ||
      res.status === 429 ||
      res.status === 503 ||
      res.headers.get("X-Discogs-Ratelimit-Remaining") === "0"
    ) {
      const ms =
        retry && isNaN(+retry)
          ? Date.parse(retry) - Date.now()
          : Number(retry) * 1000;
      next = Math.max(next, Date.now() + (ms || 60000));
    }
    if (res.status === 404 && url.startsWith("https://coverartarchive.org/"))
      return { images: [] };
    if (!res.ok) throw Error("Proveedor no disponible");
    return res.json() as Promise<unknown>;
  });
  queue = task.then(
    () => {},
    () => {},
  );
  return task;
}
export function rank(x: Item, artist: string, title: string, year: number) {
  const evidence: string[] = [];
  if (normalize(x.artist) === normalize(artist)) evidence.push("artista");
  if ([x.album, x.coverTitle].some((t) => normalize(t) === normalize(title)))
    evidence.push("título");
  const confidence = evidence.length * 45 + (x.releaseYear === year ? 10 : 0);
  if (x.releaseYear === year) evidence.push("año");
  return { confidence, evidence };
}
const disc = z.object({
  results: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      year: z.string().optional(),
      cover_image: z.string().optional(),
      genre: z.array(z.string()).optional(),
      label: z.array(z.string()).optional(),
      catno: z.string().optional(),
      country: z.string().optional(),
    }),
  ),
});
const music = z.object({
  releases: z.array(
    z.object({
      id: z.string().uuid(),
      title: z.string(),
      date: z.string().optional(),
      "artist-credit": z.array(
        z.object({ name: z.string(), joinphrase: z.string().optional() }),
      ),
    }),
  ),
});
async function discogs(x: Item, title: string, token: string) {
  const q = new URLSearchParams({
    artist: x.artist,
    release_title: title,
    type: "release",
    format: "Vinyl",
    per_page: "5",
  });
  return disc
    .parse(await request("https://api.discogs.com/database/search?" + q, token))
    .results.map((r) => {
      const [artist, ...parts] = r.title.split(" - ");
      return candidate.parse({
        key: "d" + r.id,
        source: "https://www.discogs.com/release/" + r.id,
        title: [r.title, r.year, r.country, r.label?.[0], r.catno]
          .filter(Boolean)
          .join(" · "),
        image: r.cover_image?.startsWith("https://i.discogs.com/")
          ? r.cover_image
          : null,
        genre: r.genre?.[0],
        at: Date.now(),
        ...rank(x, artist, parts.join(" - "), Number(r.year)),
      });
    });
}
async function brainz(x: Item, title: string) {
  const q = new URLSearchParams({
    query:
      "artist:" +
      JSON.stringify(x.artist) +
      " AND release:" +
      JSON.stringify(title),
    fmt: "json",
    limit: "5",
  });
  return music
    .parse(await request("https://musicbrainz.org/ws/2/release/?" + q))
    .releases.map((r) => {
      const artist = r["artist-credit"]
        .map((a) => a.name + (a.joinphrase || ""))
        .join("");
      return candidate.parse({
        key: "m" + r.id,
        source: "https://musicbrainz.org/release/" + r.id,
        title: artist + " — " + r.title + " · " + (r.date || "s/f"),
        image: "https://coverartarchive.org/release/" + r.id + "/front-500",
        at: Date.now(),
        ...rank(x, artist, r.title, Number(r.date?.slice(0, 4))),
      });
    });
}
export function decide(list: Candidate[]) {
  const candidates = Array.from(
    new Map(list.map((c) => [c.key, c])).values(),
  ).sort((a, b) => b.confidence - a.confidence);
  const exact = candidates.filter((c) => c.confidence === 100 && c.image);
  const selected = exact.length === 1 ? exact[0].key : null;
  return {
    candidates,
    selected,
    status: selected ? "auto" : candidates.length ? "review" : "empty",
  };
}
export async function lookup(x: Item) {
  const list: Candidate[] = [];
  let failed = false;
  for (const t of new Set([x.album, x.coverTitle])) {
    if (process.env.DISCOGS_TOKEN)
      try {
        list.push(...(await discogs(x, t, process.env.DISCOGS_TOKEN)));
      } catch {
        failed = true;
      }
    if (!list.some((c) => c.image && c.confidence === 100))
      try {
        list.push(...(await brainz(x, t)));
      } catch {
        failed = true;
      }
  }
  if (!list.length && failed) throw Error("No se pudo consultar el proveedor");
  const ranked = decide(list).candidates;
  const archive = z.object({
    images: z.array(z.object({ front: z.boolean() })),
  });
  for (const c of ranked) {
    if (!c.key.startsWith("m")) continue;
    const info = archive.parse(
      await request("https://coverartarchive.org/release/" + c.key.slice(1)),
    );
    if (!info.images.some((i) => i.front)) c.image = null;
  }
  return decide(ranked);
}
export function protectedMatch(x: Item) {
  return x.locked || x.status === "manual";
}
