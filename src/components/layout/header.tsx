import Image from "next/image";
import Link from "next/link";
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

        {/* TODO : lien vers le profil / menu utilisateur */}
        <div className="flex size-[65px] items-center justify-center rounded-full bg-light-orange text-sm">
          {initials}
        </div>
      </div>
    </header>
  );
}
