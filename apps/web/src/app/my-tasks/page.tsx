import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { MyTasksClient } from "@/components/tasks/MyTasksClient";

export default async function MyTasksPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell user={user}>
      <MyTasksClient />
    </AppShell>
  );
}
