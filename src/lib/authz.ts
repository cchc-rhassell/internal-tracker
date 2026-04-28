import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canAdmin, canEdit, hasRole, type Role } from "@/lib/roles";

export async function requireSession(minimumRole: Role = "VIEWER") {
  const session = await auth();
  if (!session?.user?.active) {
    redirect("/login");
  }
  if (!hasRole(session.user.role, minimumRole)) {
    redirect("/dashboard?denied=1");
  }
  return session;
}

export { canAdmin, canEdit, hasRole };
