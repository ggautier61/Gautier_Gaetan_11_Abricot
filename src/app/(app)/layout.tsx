import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import { MOCK_USER } from "@/lib/tasks";

/** Mise en page des pages connectées : en-tête + contenu + pied de page. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  const initials = `${MOCK_USER.firstName[0]}${MOCK_USER.lastName[0]}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] text-[#171717]">
      <Header initials={initials} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
