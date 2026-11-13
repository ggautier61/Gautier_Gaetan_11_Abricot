import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/auth/auth-form";
import AuthLayout from "@/components/auth/auth-layout";

export const metadata: Metadata = {
  title: "Connexion | Abricot",
};

export default function LoginPage() {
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
      <AuthForm submitLabel="Se connecter" passwordAutoComplete="current-password">
        <Link
          href="/forgot-password"
          className="mt-6 self-center text-dark-orange underline underline-offset-2 hover:opacity-80"
        >
          Mot de passe oublié?
        </Link>
      </AuthForm>
    </AuthLayout>
  );
}
