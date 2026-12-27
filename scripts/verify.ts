import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { importSeed } from "./import";
import { item, filter, initial } from "../lib/model";
const url = "http://127.0.0.1:54321";
async function verify() {
  const { PUBLISHABLE_KEY, SECRET_KEY } = JSON.parse(
    execFileSync("node_modules/.bin/supabase", ["status", "-o", "json"], {
      encoding: "utf8",
    }),
  );
  const client = (key = PUBLISHABLE_KEY) =>
    createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  const admin = client(SECRET_KEY),
    anon = client();
  const db = postgres(
    "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
  );
  const ids: string[] = [];
  async function account() {
    const email = randomUUID() + "@example.org",
      password = randomUUID();
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw error;
    const id = data.user.id;
    ids.push(id);
    const api = client();
    assert.equal(
      (await api.auth.signInWithPassword({ email, password })).error,
      null,
    );
    return { api, id, email, password };
  }
  try {
    const { api: a, id, email, password } = await account(),
      { api: b, id: other } = await account();
    const done = Error("rollback");
    await db
      .begin(async (sql) => {
        console.log(await importSeed(sql, id, true));
        assert.equal((await importSeed(sql, id, false, true)).added, 146);
        assert.equal((await importSeed(sql, id, false)).existing, 146);
        await sql`update items set notes='Test' where owner_id=${id} and shelf=1`;
        await sql`set constraints all deferred`;
        await sql`update items set shelf=5-shelf where owner_id=${id} and shelf in(2,3)`;
        assert.equal((await importSeed(sql, id, false)).added, 0);
        assert.equal(
          (
            await sql`select count(*)::int n from library l join imports im on im.item_id=l.item_id where l.owner_id=${id} and l."shelfPosition" <> (im.raw->>'shelfPosition')::int`
          )[0].n,
          2,
        );
        const rows = (
          await sql`select * from library where owner_id=${id} order by "shelfPosition"`
        ).map((r) => item.parse(r));
        assert.equal(rows[0].notes, "Test");
        assert.equal(new Set(rows.map((x) => x.id)).size, 146);
        assert(rows.every((x, i) => x.shelfPosition === i + 1));
        const ordered = filter(rows, { ...initial, sort: "Título" });
        for (const x of rows)
          assert.equal(
            ordered.find((y) => y.id === x.id)?.shelfPosition,
            x.shelfPosition,
          );
        console.log("Import, repeat, edited note, IDs and shelf positions OK");
        throw done;
      })
      .catch((e) => {
        if (e !== done) throw e;
      });
    await db`insert into profiles(owner_id) values(${id}),(${other})`;
    const [artist] =
      await db`insert into artists(owner_id,name,sort_name) values(${id},'Test','Test') returning id`;
    const [album] =
      await db`insert into albums(owner_id,credit,title) values(${id},'Test','Test') returning id`;
    await db`insert into credits(owner_id,artist_id,album_id,ordinal) values(${id},${artist.id},${album.id},1)`;
    await db`insert into releases(owner_id,album_id) values(${id},${album.id})`;
    const [copy] =
      await db`insert into items(owner_id,album_id,external_id,inventory,shelf,printed,format) values(${id},${album.id},'test',1,1,'Test','Vinyl') returning id`;
    await db`insert into imports(owner_id,item_id,raw) values(${id},${copy.id},'{}')`;
    assert.equal(
      (await a.from("preferences").insert({ owner_id: id })).error,
      null,
    );
    assert.equal(
      (
        await a
          .from("matches")
          .insert({ owner_id: id, item_id: copy.id, status: "review" })
      ).error,
      null,
    );
    for (const table of [
      "profiles",
      "artists",
      "albums",
      "credits",
      "items",
      "imports",
      "releases",
      "preferences",
      "matches",
      "library",
    ]) {
      assert.equal(
        (await a.from(table).select("*").eq("owner_id", id)).data?.length,
        1,
        table,
      );
      for (const api of [anon, b])
        assert(
          !(await api.from(table).select("*").eq("owner_id", id)).data?.length,
          table,
        );
    }
    assert(
      (
        await b
          .from("matches")
          .insert({ owner_id: other, item_id: copy.id, status: "review" })
      ).error,
    );
    assert.equal(
      (
        await b
          .from("items")
          .update({ notes: "bad" })
          .eq("id", copy.id)
          .select()
      ).data?.length,
      0,
    );
    const path = id + "/test.txt";
    assert.equal(
      (await a.storage.from("sleeves").upload(path, "test")).error,
      null,
    );
    try {
      assert((await a.storage.from("sleeves").download(path)).data);
      for (const api of [anon, b]) {
        assert((await api.storage.from("sleeves").download(path)).error);
        assert((await api.storage.from("sleeves").update(path, "bad")).error);
      }
    } finally {
      await a.storage.from("sleeves").remove([path]);
    }
    execFileSync(
      process.execPath,
      [
        "--import",
        "tsx",
        "scripts/run.ts",
        "sync",
        "--owner",
        id,
        "--target",
        "local",
        "--dry-run",
      ],
      {
        env: {
          ...process.env,
          DATABASE_URL:
            "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
        },
      },
    );
    const recordArgs = {
      record_id: "test",
      expected_version: "2026-01-01T00:00:00Z",
      entry: {
        artist: "Test",
        album: "Test",
        coverTitle: "Test",
        format: "Vinyl",
      },
    };
    assert.equal((await b.rpc("save_record", recordArgs)).error?.code, "P0002");
    assert((await anon.rpc("save_record", recordArgs)).error);
    assert.equal((await a.rpc("save_record", recordArgs)).error?.code, "40001");
    if (process.argv.includes("--browser")) {
      await db`update matches set candidates=${db.json([{ key: "m1", title: "Test", image: null, source: "https://musicbrainz.org/release/1", at: Date.now(), confidence: 90, evidence: ["artista"] }])} where owner_id=${id}`;
      await (
        await import("./auth-browser")
      ).browserCheck(email, password, PUBLISHABLE_KEY);
    }
    console.log("Auth, RLS, cross-owner FK and private storage OK");
  } finally {
    for (const id of ids) await admin.auth.admin.deleteUser(id);
    await db.end();
  }
}
verify().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
