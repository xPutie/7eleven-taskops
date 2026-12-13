import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { isManagementRole } from "@/lib/constants";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell user={user}>
      <DashboardClient isAdmin={isManagementRole(user.role)} />
    </AppShell>
  );
}
