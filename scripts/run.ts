import { parseArgs } from "node:util";
import { existsSync } from "node:fs";
import { z } from "zod";
import postgres from "postgres";
import { importSeed } from "./import";
import { item, albumKey } from "../lib/model";
import { lookup, protectedMatch } from "../lib/providers";
async function run() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const { values: v } = parseArgs({
    args: process.argv.slice(3).filter((x) => x !== "--"),
    options: {
      owner: { type: "string" },
      target: { type: "string" },
      "dry-run": { type: "boolean" },
      apply: { type: "boolean" },
      refresh: { type: "boolean" },
      artwork: { type: "boolean" },
    },
  });
  const owner = z.string().uuid().parse(v.owner);
  const url = new URL(
    process.env.DATABASE_URL ||
      "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
  );
  const local =
    v.target === "local" &&
    ["127.0.0.1", "localhost"].includes(url.hostname) &&
    url.port === "54322";
  const projectRef = v.target?.match(/^supabase:([a-z]{20})$/)?.[1];
  const hosted =
    process.argv[2] === "seed" &&
    projectRef &&
    url.protocol === "postgresql:" &&
    (url.hostname === `db.${projectRef}.supabase.co` ||
      (url.hostname.endsWith(".pooler.supabase.com") &&
        url.username === `postgres.${projectRef}`));
  if ((!local && !hosted) || !!v.apply === !!v["dry-run"])
    throw Error("Indicá el destino y usá --dry-run o --apply.");
  const db = postgres(url.href, {
    max: 1,
    ...(hosted ? { ssl: "verify-full", prepare: false } : {}),
  });
  try {
    if (process.argv[2] === "seed") {
      console.log(await importSeed(db, owner, !v.apply, v.artwork));
      return;
    }
    const rows = z
      .array(item)
      .parse(
        await db`select * from library where owner_id=${owner} order by "shelfPosition"`,
      );
    if (!rows.length) {
      console.log({ total: 0, pending: 0 });
      return;
    }
    const work = rows.filter(
      (r) =>
        !protectedMatch(r) &&
        (v.refresh ||
          !r.status ||
          r.status === "failed" ||
          r.candidates?.some(
            (c) => c.key.startsWith("d") && Date.now() - c.at >= 21600000,
          )),
    );
    console.log({
      dry: !v.apply,
      total: rows.length,
      pending: work.length,
      skipped: rows.length - work.length,
    });
    if (!v.apply) return;
    if (!process.env.METADATA_CONTACT) throw Error("Falta METADATA_CONTACT");
    const cache = new Map<string, Awaited<ReturnType<typeof lookup>>>();
    let failed = 0,
      review = 0;
    for (const x of work) {
      const key = JSON.stringify([albumKey(x), x.coverTitle, x.releaseYear]);
      let result;
      try {
        result = cache.get(key) ?? (await lookup(x));
        cache.set(key, result);
      } catch {
        failed++;
        await db`insert into matches(owner_id,item_id,status) values(${owner},${x.item_id!},'failed') on conflict do nothing`;
        break;
      }
      if (result.status === "review") review++;
      await db`insert into matches(owner_id,item_id,status,candidates,selected) values(${owner},${x.item_id!},${result.status},${db.json(result.candidates)},${result.selected}) on conflict(owner_id,item_id) do update set status=excluded.status,candidates=excluded.candidates,selected=excluded.selected where not matches.locked and matches.status <> 'manual'`;
    }
    console.log({ queries: cache.size, review, failed });
    if (failed) process.exitCode = 1;
  } finally {
    await db.end();
  }
}
run().catch((e) => {
  console.error(
    e instanceof z.ZodError
      ? e.issues.map((i) => [i.path, i.message])
      : e.code || "Revisá los parámetros, la cuenta y la conexión local",
  );
  process.exitCode = 1;
});
