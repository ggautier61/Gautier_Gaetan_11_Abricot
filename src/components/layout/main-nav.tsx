"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { DashboardIcon, FolderIcon } from "@/components/icons";

export const links = [
  { href: "/dashboard", label: "Tableau de bord", Icon: DashboardIcon },
  { href: "/projects", label: "Projets", Icon: FolderIcon },
];

/** Liens de navigation ; `pathname` sert à mettre l'onglet courant en noir. */
function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav className="hidden items-center gap-4 md:flex">
      {links.map(({ href, label, Icon }) => {
        const active = pathname?.startsWith(href) ?? false;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex h-[78px] w-[248px] items-center justify-center gap-3 rounded-[10px] text-base transition-colors ${
              active
                ? "bg-[#1F1F1F] text-white"
                : "text-dark-orange hover:bg-light-orange"
            }`}
          >
            <Icon width={22} height={22} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

/**
 * Navigation principale.
 * L'URL n'est pas connue au build sur les pages à paramètre (/projects/[id]) :
 * on affiche d'abord les liens sans onglet actif, puis l'onglet actif dès que l'URL est lue.
 */
export default function MainNav() {
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <ActiveNavLinks />
    </Suspense>
  );
}
