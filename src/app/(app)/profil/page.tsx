import type { Metadata } from "next";
import { Suspense } from "react";
import ProfileForm from "@/components/profile/profile-form";
import { getCurrentUser } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Profil | Abricot",
};

export default function ProfilePage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-6 py-10 md:py-20">
      <Suspense fallback={<p className="text-grey-600">Chargement du profil…</p>}>
        <ProfileSection />
      </Suspense>
    </div>
  );
}

async function ProfileSection() {
  const user = await getCurrentUser();
  const parts = (user.name ?? "").trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] ?? "";
  const lastName = parts.slice(1).join(" ");

  return (
    <section className="rounded-[10px] border border-grey-200 bg-white px-6 py-10 md:px-14">
      <h1 className="font-manrope mb-2 text-2xl font-semibold">Mon compte</h1>
      <p className="mb-10 text-grey-600">{user.name ?? user.email}</p>
      <ProfileForm
        firstName={firstName}
        lastName={lastName}
        email={user.email}
      />
    </section>
  );
}
