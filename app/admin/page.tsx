import { redirect } from "next/navigation";
import { Frame } from "@/components/Frame";
import Dashboard from "@/components/dashboard/Dashboard";
import { isAdmin } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function Admin() {
  if (!(await isAdmin())) redirect("/api/auth/signin?callbackUrl=%2Fadmin");
  return (
    <Frame>
      <Dashboard />
    </Frame>
  );
}
