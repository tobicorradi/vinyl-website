import { notFound } from "next/navigation";
import { library } from "../../../lib/server";
import { Collection } from "../../../components/collection";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    data = await library(id);
  if (!data.rows.some((r) => r.id === id)) notFound();
  return <Collection {...data} id={id} />;
}
