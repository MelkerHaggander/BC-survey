import { redirect } from "next/navigation";
import Survey from "@/components/survey/Survey";
import { collectionStatus } from "@/lib/production.mjs";

export const dynamic = "force-dynamic";
export default async function SurveyPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  if (!collectionStatus().open) {
    const { mode } = await searchParams;
    redirect(mode === "kiosk" ? "/?mode=kiosk&source=kiosk" : "/");
  }
  return <Survey />;
}
