import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { redirect?: string };
}) {
  return (
    <AuthShell title="Welcome back" subtitle="Log in to your LeadFlow account.">
      <AuthForm mode="login" redirectTo={searchParams.redirect} />
    </AuthShell>
  );
}
