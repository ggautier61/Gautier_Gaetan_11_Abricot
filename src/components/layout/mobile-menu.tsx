"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { links } from "./main-nav";

type NavLinksProps = {
  pathname: string | null;
  onNavigate: () => void;
};

/** Liens verticaux du drawer ; `pathname` sert à mettre l'onglet courant en noir. */
function NavLinks({ pathname, onNavigate }: NavLinksProps) {
  return (
    <ul className="flex flex-col gap-2">
      {links.map(({ href, label, Icon }) => {
        const active = pathname?.startsWith(href) ?? false;
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={`flex min-h-[56px] items-center gap-3 rounded-[10px] px-4 text-base transition-colors ${
                active ? "bg-[#1F1F1F] text-white" : "text-dark-orange hover:bg-light-orange"
              }`}
            >
              <Icon width={22} height={22} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveNavLinks({ onNavigate }: { onNavigate: () => void }) {
  return <NavLinks pathname={usePathname()} onNavigate={onNavigate} />;
}

/**
 * Menu de navigation mobile : bouton hamburger + drawer latéral (natif <dialog>).
 * Masqué à partir de `md` où la navigation desktop prend le relais.
 * L'URL n'est pas connue au build : on affiche d'abord les liens sans onglet actif,
 * puis l'onglet actif dès que l'URL est lue (même approche que MainNav).
 */
export default function MobileMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // Synchronise l'état React avec l'élément <dialog> du navigateur.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label="Ouvrir le menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
        className="flex size-11 items-center justify-center rounded-[10px] border border-grey-200 bg-white text-[#1F1F1F] hover:bg-light-orange"
      >
        <MenuIcon width={22} height={22} />
      </button>

      <dialog
        id="mobile-menu"
        ref={dialogRef}
        aria-label="Menu de navigation"
        onClose={close}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-[min(80vw,320px)] max-w-none bg-white p-0 text-[#171717] backdrop:bg-black/40"
      >
        <div className="flex h-full flex-col px-6 py-6">
          <div className="mb-10 flex items-center justify-between">
            <Image src="/images/Logo-orange.svg" alt="Abricot" width={147} height={19} />
            <button
              type="button"
              aria-label="Fermer le menu"
              onClick={close}
              className="flex size-10 items-center justify-center rounded-full text-grey-600 hover:bg-grey-200"
            >
              <CloseIcon width={20} height={20} />
            </button>
          </div>

          <nav aria-label="Navigation principale">
            <Suspense fallback={<NavLinks pathname={null} onNavigate={close} />}>
              <ActiveNavLinks onNavigate={close} />
            </Suspense>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
