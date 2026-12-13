import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { TemplatesClient } from "@/components/tasks/TemplatesClient";
import { isManagementRole } from "@/lib/constants";

export default async function TemplatesPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (!isManagementRole(user.role)) {
    redirect("/my-tasks");
  }

  return (
    <AppShell user={user}>
      <TemplatesClient />
    </AppShell>
  );
}
