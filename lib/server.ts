import {
  cookieName,
  validSession,
  snapshotEnabled,
  snapshotRows,
} from "./snapshot";
import { preview } from "./preview";
import { localTracklists } from "./tracklist-preview";
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { item, trackTitles, type Item } from "./model";
import { readSeed } from "./seed";
import type { Database } from "./database.types";
export async function client() {
  const jar = await cookies();
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key && process.env.NODE_ENV === "development") {
    const h = await headers();
    if (
      /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(h.get("host") || "") &&
      !h.get("forwarded") &&
      (!h.get("x-forwarded-host") ||
        h.get("x-forwarded-host") === h.get("host")) &&
      (!h.get("origin") || h.get("origin") === "http://" + h.get("host"))
    )
      return null;
  }
  if (!url || !key) notFound();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          for (const c of values) jar.set(c.name, c.value, c.options);
        } catch {
          /* Read-only Server Component cookies */
        }
      },
    },
  });
}
export async function session() {
  const db = await client();
  if (!db) return null;
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/ingresar");
  return { db, owner: user.id };
}
export function current(row: Item) {
  return {
    ...row,
    candidates: row.candidates?.filter(
      (c) => !c.key.startsWith("d") || Date.now() - c.at < 21600000,
    ),
  };
}
function project(rows: Item[], id?: string) {
  return rows.map((x) => {
    if (x.id === id) return x;
    return {
      ...x,
      photo: null,
      position: null,
      sourceFile: null,
      details: undefined,
      tracks: undefined,
      reference_tracklist: undefined,
      trackTitles: trackTitles(x),
      item_id: undefined,
      version: undefined,
      notes: rows.some(
        (y) => x !== y && x.artist === y.artist && x.album === y.album,
      )
        ? (x.notes?.split(" · ")[0] ?? null)
        : null,
      candidates: x.candidates?.filter((c) => c.key === x.selected),
    };
  });
}
export async function library(id?: string) {
  if (snapshotEnabled()) {
    if (!validSession((await cookies()).get(cookieName)?.value))
      redirect("/ingresar");
    return { rows: project(snapshotRows(), id), owner: "snapshot" };
  }
  const auth = await session();
  if (!auth)
    return {
      rows: project(await preview(await localTracklists(await readSeed())), id),
      owner: "local",
    };
  const { db, owner } = auth;
  const rows: Item[] = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await db
      .from("library")
      .select("*")
      .eq("owner_id", owner)
      .order("shelfPosition")
      .range(offset, offset + pageSize - 1);
    if (error) throw Error("No pudimos cargar la colección.");
    rows.push(...z.array(item).parse(data).map(current));
    if (data.length < pageSize) break;
  }
  return { rows: project(rows, id), owner };
}
