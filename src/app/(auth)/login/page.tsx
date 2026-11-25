import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AuthForm from "@/components/auth/auth-form";
import AuthLayout from "@/components/auth/auth-layout";
import { loginAction } from "@/lib/auth/actions";

export const metadata: Metadata = {
  title: "Connexion | Abricot",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthLayout
      title="Connexion"
      backgroundSrc="/images/login-background.jpg"
      footer={
        <p>
          Pas encore de compte ?{" "}
          <Link
            href="/register"
            className="ml-1 text-dark-orange underline underline-offset-2 hover:opacity-80"
          >
            Créer un compte
          </Link>
        </p>
      }
    >
      <Suspense
        fallback={
          <AuthForm
            action={loginAction}
            submitLabel="Se connecter"
            passwordAutoComplete="current-password"
          />
        }
      >
        <LoginForm searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}

async function LoginForm({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { next } = await searchParams;

  return (
    <AuthForm
      action={loginAction}
      submitLabel="Se connecter"
      passwordAutoComplete="current-password"
      next={typeof next === "string" ? next : undefined}
    />
  );
}
