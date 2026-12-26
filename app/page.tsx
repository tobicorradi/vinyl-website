import { library } from "../lib/server";
import { Collection } from "../components/collection";
export default async function Page() {
  return <Collection {...await library()} />;
}
