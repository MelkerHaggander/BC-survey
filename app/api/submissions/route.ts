import { submit } from "@/lib/collection";
import { body, throttle, json, failure } from "@/lib/http";
export async function POST(req: Request) {
  try {
    const input = await body(req);
    await throttle("submit");
    return json(await submit(input));
  } catch (e) {
    return failure(e);
  }
}
