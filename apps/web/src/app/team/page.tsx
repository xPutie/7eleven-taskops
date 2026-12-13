import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { TeamClient } from "@/components/team/TeamClient";

export default async function TeamPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell user={user}>
      <TeamClient isAdmin={user.role === "ADMIN"} />
    </AppShell>
  );
}
