"use server";
import { cookies } from "next/headers";
import {
  snapshotEnabled,
  checkPassword,
  cookieName,
  issueSession,
  lifetime,
} from "../lib/snapshot";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { client, session, current } from "../lib/server";
import { item } from "../lib/model";
import { lookup, protectedMatch } from "../lib/providers";
export async function login(form: FormData) {
  if (snapshotEnabled()) {
    if (!checkPassword(String(form.get("password"))))
      redirect("/ingresar?error=1");
    (await cookies()).set(cookieName, issueSession(), {
      secure: true,
      httpOnly: true,
      sameSite: "lax",
      maxAge: lifetime,
      path: "/",
    });
    redirect("/");
  }
  const db = await client();
  if (db) {
    const { error } = await db.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) redirect("/ingresar?error=1");
  }
  redirect("/");
}
export async function logout() {
  if (snapshotEnabled()) {
    (await cookies()).set(cookieName, "", {
      secure: true,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    redirect("/ingresar");
  }
  const db = await client();
  await db?.auth.signOut({ scope: "local" });
  redirect("/ingresar");
}
export async function review(id: string, action: string) {
  if (snapshotEnabled()) return "Esta vista es de solo lectura.";
  const auth = await session();
  if (!auth) return "Esta vista es de solo lectura.";
  const { db, owner } = auth;
  const { data } = await db
    .from("library")
    .select("*")
    .eq("owner_id", owner)
    .eq("id", id)
    .single();
  if (!data?.item_id) return "No encontramos el ejemplar.";
  const x = current(item.parse(data));
  if (x.locked && action !== "unlock") return "Desbloqueá la tapa primero.";
  try {
    let change;
    if (action === "retry") {
      if (protectedMatch(x))
        return "Quitá la selección antes de buscar de nuevo.";
      change = await lookup(x);
    } else if (action === "lock" || action === "unlock")
      change = { locked: action === "lock" };
    else if (action === "clear") change = { selected: null, status: "review" };
    else if (x.candidates?.some((c) => c.key === action))
      change = { selected: action, status: "manual" };
    else return "Elegí otra opción.";
    let error;
    if (x.status) {
      const result = await db
        .from("matches")
        .update(change)
        .eq("owner_id", owner)
        .eq("item_id", data.item_id)
        .eq("locked", !!x.locked)
        .eq("status", x.status)
        .select()
        .single();
      error = result.error;
    } else {
      if (!("candidates" in change)) return "Primero buscá una tapa.";
      error = (
        await db
          .from("matches")
          .insert({ ...change, owner_id: owner, item_id: data.item_id })
      ).error;
    }
    if (error)
      return "No se guardó el cambio. Actualizá la página e intentá de nuevo.";
    revalidatePath("/", "layout");
    return "";
  } catch {
    return "No se pudo consultar el proveedor. Revisá la conexión y la configuración.";
  }
}
