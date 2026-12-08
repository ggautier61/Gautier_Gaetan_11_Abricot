import Image from "next/image";
import Link from "next/link";
import Avatar from "@/components/ui/avatar";
import MainNav from "./main-nav";

type HeaderProps = {
  /** Initiales de l'utilisateur connecté, affichées dans la pastille. */
  initials: string;
};

export default function Header({ initials }: HeaderProps) {
  return (
    <header className="bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <div className="mx-auto flex h-[94px] w-full max-w-[1240px] items-center justify-between px-6">
        <Link href="/dashboard" aria-label="Abricot, tableau de bord">
          <Image src="/images/Logo-orange.svg" alt="Abricot" width={147} height={19} />
        </Link>

        <MainNav />

        <Link
          href="/profil"
          aria-label="Profil"
          className="rounded-full outline-offset-4 hover:opacity-90"
        >
          <Avatar initials={initials} className="size-[65px] text-sm" />
        </Link>
      </div>
    </header>
  );
}
