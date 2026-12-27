import type { Sql, TransactionSql } from "postgres";
import { readSeed } from "../lib/seed";
import { remoteArtwork } from "../lib/preview";
import { albumKey, art } from "../lib/model";
export async function importSeed(
  db: Sql | TransactionSql,
  owner: string,
  dry: boolean,
  includeArtwork = false,
) {
  const rows = await readSeed();
  const selected = new Map(
    (includeArtwork ? await remoteArtwork(rows) : []).map((row) => [
      row.id,
      art(row),
    ]),
  );
  const report = {
    referenceCovers: Array.from(selected.values()).filter(Boolean).length,
    dry,
    total: rows.length,
    albums: new Set(rows.map(albumKey)).size,
    artists: new Set(rows.map((r) => r.artist)).size,
    repeated: rows
      .filter(
        (r, i) => rows.findIndex((y) => albumKey(y) === albumKey(r)) !== i,
      )
      .map((r) => r.shelfPosition),
    unknownYears: rows
      .filter((r) => !r.releaseYear)
      .map((r) => r.shelfPosition),
    missingPhotos: rows.filter((r) => !r.sourceFile).length,
    added: 0,
    existing: 0,
    conflicts: [] as string[],
  };
  const execute = async (sql: TransactionSql) => {
    await sql`select id from auth.users where id=${owner} for update`.then(
      (r) => {
        if (!r.length) throw Error("Cuenta inexistente");
      },
    );
    const existing =
      await sql`select external_id,shelf,inventory,raw from items i left join imports im on im.item_id=i.id where i.owner_id=${owner}`;
    const fresh = rows.filter((r) => {
      const before = existing.find((e) => e.external_id === r.id);
      if (before) {
        report.existing++;
        if (
          !before.raw ||
          Object.entries(r).some(([k, v]) => before.raw[k] !== v)
        )
          report.conflicts.push(r.id);
        return false;
      }
      if (
        existing.some(
          (e) =>
            e.shelf === r.shelfPosition || e.inventory === r.inventoryNumber,
        )
      )
        report.conflicts.push(r.id);
      return true;
    });
    if (report.conflicts.length) return;
    report.added = fresh.length;
    if (dry) return;
    await sql`insert into profiles values(${owner}) on conflict do nothing`;
    for (const r of fresh) {
      await sql`insert into artists(owner_id,name,sort_name) values(${owner},${r.artist},${r.sortArtist}) on conflict do nothing`;
      await sql`insert into albums(owner_id,credit,title,year) values(${owner},${r.artist},${r.album},${r.releaseYear}) on conflict do nothing`;
      const [{ id: album }] =
        await sql`select id from albums where owner_id=${owner} and credit=${r.artist} and title=${r.album}`;
      await sql`insert into credits(owner_id,album_id,artist_id,ordinal) select owner_id,${album},id,1 from artists where owner_id=${owner} and name=${r.artist} on conflict do nothing`;
      const release = r.editionYear
        ? (
            await sql`insert into releases(owner_id,album_id,year) values(${owner},${album},${r.editionYear}) returning id`
          )[0].id
        : null;
      const [{ id }] =
        await sql`insert into items(owner_id,external_id,album_id,release_id,inventory,shelf,printed,notes,format) values(${owner},${r.id},${album},${release},${r.inventoryNumber},${r.shelfPosition},${r.coverTitle},${r.notes},${r.format}) returning id`;
      await sql`insert into imports(owner_id,item_id,raw) values(${owner},${id},${sql.json(r)})`;
      const cover = selected.get(r.id);
      if (cover)
        await sql`insert into matches(owner_id,item_id,candidates,selected,status)
        values(${owner},${id},${sql.json([cover])},${cover.key},'manual')`;
    }
  };
  if ("savepoint" in db) await execute(db);
  else await db.begin(execute);
  if (report.conflicts.length) process.exitCode = 1;
  return report;
}
