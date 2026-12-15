import { isAdmin } from "@/lib/auth";
import { failure, json } from "@/lib/http";
import { filters, dataset } from "@/lib/report";
import { summarize } from "@/lib/analytics";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  try {
    if (!(await isAdmin())) return json({ error: "Behörighet krävs." }, 403);
    const f = filters(new URL(req.url).searchParams);
    return json(summarize(await dataset(f), !!f.age));
  } catch (e) {
    return failure(e);
  }
}
