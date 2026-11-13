"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardIcon, FolderIcon } from "@/components/icons";

const links = [
  { href: "/dashboard", label: "Tableau de bord", Icon: DashboardIcon },
  { href: "/projects", label: "Projets", Icon: FolderIcon },
];

/** Navigation principale : l'onglet de la page courante est en noir. */
export default function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-4">
      {links.map(({ href, label, Icon }) => {
        const active = pathname.startsWith(href);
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
