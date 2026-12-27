import { notFound } from "next/navigation";
import { library } from "../../../lib/server";
import { RecordEditor } from "../../../components/record-editor";

export default async function Page() {
  const { rows, owner } = await library();
  if (owner === "local" || owner === "snapshot") notFound();
  return <RecordEditor last={rows.at(-1)?.shelfPosition ?? 0} />;
}
