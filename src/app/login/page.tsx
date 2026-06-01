import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in · Verifix" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-secondary p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground text-xl font-bold">
            V
          </div>
          <h1 className="text-2xl font-bold">Verifix</h1>
          <p className="text-sm text-muted-foreground">Zero-trust workforce management</p>
        </div>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
        <p className="text-center text-xs text-muted-foreground">
          Demo: admin@verifix.dev · password: <code>admin1234</code>
        </p>
      </div>
    </main>
  );
}
