import { Suspense } from "react";
import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import { getCurrentUser } from "@/lib/auth/dal";
import { getUserInitials } from "@/lib/auth/user";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] text-[#171717]">
      <Suspense fallback={<Header initials="··" />}>
        <AuthenticatedHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

async function AuthenticatedHeader() {
  const user = await getCurrentUser();
  return <Header initials={getUserInitials(user.name)} />;
}
