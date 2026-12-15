import { collectionStatus } from "../lib/production.mjs";

const { open, invalidSettings } = collectionStatus();
if (invalidSettings.length) {
  console.error(
    `Lanseringen är aktiverad. Kontrollera ${invalidSettings.join(", ")} i Vercels produktionsmiljö.`,
  );
  process.exitCode = 1;
} else if (!open) {
  console.info(
    "Bygger startsidan med stängd insamling. Sätt LAUNCH_APPROVED=yes när enkäten ska öppnas.",
  );
}
