import Start from "@/components/survey/Start";
import { collectionStatus } from "@/lib/production.mjs";

export const dynamic = "force-dynamic";
export default function Home() {
  return <Start open={collectionStatus().open} />;
}
