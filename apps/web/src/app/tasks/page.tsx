import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { TasksBoardClient } from "@/components/tasks/TasksBoardClient";
import { isManagementRole } from "@/lib/constants";

export default async function TasksPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell user={user}>
      <TasksBoardClient isAdmin={isManagementRole(user.role)} />
    </AppShell>
  );
}
