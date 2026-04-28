import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.active) redirect("/dashboard");
  const microsoftEnabled = Boolean(
    process.env.MICROSOFT_ENTRA_CLIENT_ID &&
      process.env.MICROSOFT_ENTRA_CLIENT_SECRET &&
      process.env.MICROSOFT_ENTRA_TENANT_ID
  );
  return (
    <main className="grid min-h-screen place-items-center bg-shell px-4 py-10">
      <LoginForm devLoginEnabled={process.env.ENABLE_DEV_LOGIN === "true"} microsoftEnabled={microsoftEnabled} />
    </main>
  );
}
