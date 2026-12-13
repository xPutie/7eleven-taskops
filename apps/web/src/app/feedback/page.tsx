import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { FeedbackListClient } from "@/components/feedback/FeedbackListClient";

export default async function FeedbackPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell user={user}>
      <FeedbackListClient />
    </AppShell>
  );
}
