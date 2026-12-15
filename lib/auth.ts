import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import GitHub from "next-auth/providers/github";
import { adminConfigured } from "./production.mjs";
export function allowed(id: unknown) {
  return (
    typeof id === "string" &&
    /^\d+$/.test(id) &&
    (process.env.ADMIN_GITHUB_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .includes(id)
  );
}
export const authOptions: NextAuthOptions = {
  secret: process.env.AUTH_SECRET,
  theme: {
    colorScheme: "light",
    brandColor: "#181817",
    logo: "/brand/boring-context.svg",
  },
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID || "",
      clientSecret: process.env.AUTH_GITHUB_SECRET || "",
      authorization: { params: { scope: "read:user" } },
    }),
  ],
  session: { strategy: "jwt", maxAge: 4 * 3600 },
  callbacks: {
    async signIn({ account }) {
      return (
        account?.provider === "github" && allowed(account.providerAccountId)
      );
    },
    async jwt({ token, account }) {
      if (account?.provider === "github")
        token.githubId = account.providerAccountId;
      return token;
    },
    async session({ session, token }) {
      session.user = {
        name: allowed(token.githubId) ? String(token.githubId) : null,
      };
      return session;
    },
  },
};
export async function isAdmin() {
  if (!process.env.AUTH_SECRET || !adminConfigured()) return false;
  const session = await getServerSession(authOptions);
  return allowed(session?.user?.name);
}
