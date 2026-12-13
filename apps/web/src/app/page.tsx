import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { isManagementRole } from "@/lib/constants";

export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (isManagementRole(user.role)) {
    redirect("/dashboard");
  }
  redirect("/my-tasks");
}
