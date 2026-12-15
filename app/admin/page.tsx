import { redirect } from "next/navigation";
import Link from "next/link";
import { Frame } from "@/components/Frame";
import Dashboard from "@/components/dashboard/Dashboard";
import { isAdmin } from "@/lib/auth";
import { adminConfigured } from "@/lib/production.mjs";
export const dynamic = "force-dynamic";
export default async function Admin() {
  if (!adminConfigured())
    return (
      <Frame>
        <main className="reading">
          <Link href="/">← Till startsidan</Link>
          <h1>Administration</h1>
          <p>
            Administrationen öppnar när databasen och inloggningen är
            konfigurerade.
          </p>
        </main>
      </Frame>
    );
  if (!(await isAdmin())) redirect("/api/auth/signin?callbackUrl=%2Fadmin");
  return (
    <Frame>
      <Dashboard />
    </Frame>
  );
}
