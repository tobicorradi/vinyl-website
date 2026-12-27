"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { session } from "../lib/server";
import { snapshotEnabled } from "../lib/snapshot";
import { recordFields, type SaveRecordState } from "../lib/record-form";

export async function saveRecord(
  recordId: string | null,
  version: string | null,
  _: SaveRecordState,
  form: FormData,
): Promise<SaveRecordState> {
  if (snapshotEnabled())
    return { error: "La colección está en modo de solo lectura." };
  const auth = await session();
  if (!auth) return { error: "La colección está en modo de solo lectura." };
  const parsed = recordFields.safeParse({
    artist: form.get("artist"),
    album: form.get("album"),
    coverTitle: form.get("coverTitle"),
    releaseYear: form.get("releaseYear"),
    editionYear: form.get("editionYear"),
    shelfPosition: form.get("shelfPosition"),
    format: form.get("format"),
    notes: form.get("notes"),
    allowDuplicate: form.get("allowDuplicate") === "on",
  });
  if (!parsed.success)
    return {
      error: "Revisá los títulos, los años y la posición antes de guardar.",
    };
  const { data, error } = await auth.db.rpc("save_record", {
    record_id: recordId!,
    expected_version: version!,
    entry: {
      ...parsed.data,
      coverTitle: parsed.data.coverTitle || parsed.data.album,
    },
  });
  if (error || !data) {
    if (error?.code === "P2001")
      return {
        duplicate: true,
        error:
          "Ya hay un ejemplar de ese álbum en tu colección. Confirmá si querés guardar otra copia.",
      };
    if (error?.code === "40001")
      return {
        error:
          "El disco o su posición cambió mientras editabas. Volvé a abrir la ficha para ver los datos actualizados.",
      };
    if (error?.code === "22023")
      return {
        error: "Revisá que la posición elegida esté dentro de tu estante.",
      };
    return { error: "No pudimos guardar el disco. Volvé a intentar." };
  }
  revalidatePath("/");
  redirect("/disco/" + data);
}
