import { start } from "@/lib/collection";
import { body, throttle, json, failure } from "@/lib/http";
export async function POST(req: Request) {
  try {
    const input = await body(req);
    await throttle("start");
    return json(await start(input));
  } catch (e) {
    return failure(e);
  }
}
