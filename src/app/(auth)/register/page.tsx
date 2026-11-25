import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/auth/auth-form";
import AuthLayout from "@/components/auth/auth-layout";
import { registerAction } from "@/lib/auth/actions";

export const metadata: Metadata = {
  title: "Inscription | Abricot",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Inscription"
      backgroundSrc="/images/signup-background.jpg"
      footer={
        <p className="text-center">
          Déjà inscrit ?{" "}
          <Link
            href="/login"
            className="ml-1 text-dark-orange underline underline-offset-2 hover:opacity-80"
          >
            Se connecter
          </Link>
        </p>
      }
    >
      <AuthForm
        action={registerAction}
        submitLabel="S’inscrire"
        passwordAutoComplete="new-password"
        showName
      />
    </AuthLayout>
  );
}
