import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";

export default function SignupPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Start finding verified leads in minutes — free to start."
    >
      <AuthForm mode="signup" />
    </AuthShell>
  );
}
