import Image from "next/image";
import Link from "next/link";
import Avatar from "@/components/ui/avatar";
import MainNav from "./main-nav";
import MobileMenu from "./mobile-menu";

type HeaderProps = {
  /** Initiales de l'utilisateur connecté, affichées dans la pastille. */
  initials: string;
};

export default function Header({ initials }: HeaderProps) {
  return (
    <header className="bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <div className="mx-auto flex h-[72px] w-full max-w-[1240px] items-center justify-between px-6 md:h-[94px]">
        <Link href="/dashboard" aria-label="Abricot, tableau de bord">
          <Image src="/images/Logo-orange.svg" alt="Abricot" width={147} height={19} />
        </Link>

        <MainNav />

        <div className="flex items-center gap-3 md:gap-0">
          <MobileMenu />

          <Link
            href="/profil"
            aria-label="Profil"
            className="rounded-full outline-offset-4 hover:opacity-90"
          >
            <Avatar initials={initials} className="size-10 text-sm md:size-[65px]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
