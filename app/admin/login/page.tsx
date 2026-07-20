import { Suspense } from "react";
import AdminLoginForm from "@/components/admin-login-form";

export default function AdminLoginPage(): React.ReactNode {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
      <AdminLoginForm />
    </Suspense>
  );
}
