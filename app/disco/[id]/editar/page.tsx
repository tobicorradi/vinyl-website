import { notFound } from "next/navigation";
import { library } from "../../../../lib/server";
import { RecordEditor } from "../../../../components/record-editor";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { rows, owner } = await library(id);
  const record = rows.find((row) => row.id === id);
  if (owner === "local" || owner === "snapshot" || !record?.version) notFound();
  return (
    <RecordEditor
      record={record}
      version={record.version}
      last={rows.at(-1)?.shelfPosition ?? 0}
    />
  );
}
