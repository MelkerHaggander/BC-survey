import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";
import { json } from "@/lib/http";
import { adminConfigured } from "@/lib/production.mjs";
const handler = NextAuth(authOptions);
async function auth(
  request: Request,
  context: RouteContext<"/api/auth/[...nextauth]">,
) {
  if (!adminConfigured())
    return json({ error: "Inloggningen är stängd." }, 503);
  return handler(request, context);
}
export { auth as GET, auth as POST };
