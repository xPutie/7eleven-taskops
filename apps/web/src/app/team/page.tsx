import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { TeamClient } from "@/components/team/TeamClient";
import { isManagementRole } from "@/lib/constants";

export default async function TeamPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell user={user}>
      <TeamClient isAdmin={isManagementRole(user.role)} />
    </AppShell>
  );
}
