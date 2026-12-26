import { readFile } from "node:fs/promises";
import { z } from "zod";
import { client } from "../../../lib/server";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (
    process.env.NODE_ENV !== "development" ||
    !z.uuid().safeParse(id).success ||
    (await client())
  )
    return new Response(null, { status: 404 });
  try {
    const bytes = await readFile(process.cwd() + "/private/caa/" + id + ".jpg");
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
