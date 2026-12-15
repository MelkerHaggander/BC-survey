import { isAdmin } from "@/lib/auth";
import { failure, json } from "@/lib/http";
import { filters, dataset } from "@/lib/report";
import { csv } from "@/lib/analytics";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  try {
    if (!(await isAdmin())) return json({ error: "Behörighet krävs." }, 403);
    const f = filters(new URL(req.url).searchParams, true);
    return new Response(csv(await dataset(f), !!f.comments), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="bc-survey.csv"',
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return failure(e);
  }
}
