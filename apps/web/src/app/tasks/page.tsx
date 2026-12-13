import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { TasksBoardClient } from "@/components/tasks/TasksBoardClient";

export default async function TasksPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell user={user}>
      <TasksBoardClient isAdmin={user.role === "ADMIN"} />
    </AppShell>
  );
}
