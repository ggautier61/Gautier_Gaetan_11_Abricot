import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page introuvable | Abricot",
  description: "La page que vous cherchez n'existe pas ou a été déplacée.",
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F9FAFB] text-[#171717]">
      {/* Décor de fond */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 size-[420px] rounded-full bg-light-orange opacity-70 blur-3xl" />
        <div className="absolute -right-24 -bottom-40 size-[480px] rounded-full bg-light-orange opacity-60 blur-3xl" />
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(rgba(211, 89, 11, 0.14) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            maskImage: "radial-gradient(ellipse at center, black, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black, transparent 72%)",
          }}
        />
      </div>

      <header className="relative z-10 mx-auto w-full max-w-[1240px] px-6 py-10">
        <Link href="/dashboard" aria-label="Abricot, tableau de bord">
          <Image src="/images/Logo-orange.svg" alt="Abricot" width={147} height={19} priority />
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 py-10">
        <div className="flex w-full max-w-[640px] flex-col items-center text-center">
          <div
            aria-hidden
            className="font-manrope mb-8 flex items-center justify-center gap-3 text-[104px] leading-none font-bold text-dark-orange sm:gap-5 sm:text-[156px]"
          >
            <span>4</span>
            <LostApricot className="h-[88px] w-[88px] drop-shadow-[0_10px_18px_rgba(211,89,11,0.25)] sm:h-[132px] sm:w-[132px]" />
            <span>4</span>
          </div>

          <p className="sr-only">Erreur 404</p>
          <h1 className="font-manrope mb-4 text-2xl font-semibold text-[#1F1F1F] sm:text-3xl">
            Oups&nbsp;! Cette page a été croquée.
          </h1>
          <p className="mb-10 max-w-[440px] text-base leading-relaxed text-grey-600">
            Elle n&apos;existe pas, a été déplacée… ou n&apos;a jamais mûri. Pas de panique,
            votre abricot vous ramène sur le bon chemin.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/dashboard"
              className="flex h-[50px] items-center justify-center rounded-[10px] bg-dark-orange px-8 text-white transition-colors hover:bg-[#B84A08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-orange"
            >
              Retour au tableau de bord
            </Link>
           
          </div>
        </div>
      </main>

      <footer className="relative z-10 bg-white">
        <div className="mx-auto flex h-[68px] w-full max-w-[1240px] items-center justify-between px-6 md:px-8">
          <Image src="/images/Logo-black.svg" alt="Abricot" width={101} height={13} />
          <p>Abricot 2025</p>
        </div>
      </footer>
    </div>
  );
}

function LostApricot({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 140"
      className={className}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="70" cy="124" rx="42" ry="8" fill="#D3590B" opacity="0.12" />
      <path
        d="M70 24c-26 0-48 19-48 44s22 44 48 44 48-19 48-44-22-44-48-44Z"
        fill="url(#apricot-gradient)"
      />
      <ellipse
        cx="52"
        cy="52"
        rx="14"
        ry="9"
        fill="#FFFFFF"
        opacity="0.35"
        transform="rotate(-25 52 52)"
      />
      <path
        d="M70 26c1-9 6-15 15-17"
        stroke="#7A4B2A"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M82 12c11-5 21 0 23 11-11 4-20 1-23-11Z" fill="#27AE60" />
      <path
        d="M85 15c6 0 11 2 15 6"
        stroke="#1E8A4C"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="58" cy="66" r="4" fill="#5B2B00" />
      <circle cx="82" cy="66" r="4" fill="#5B2B00" />
      <path
        d="M60 82c4-4 7-4 10 0s6 4 10 0"
        stroke="#5B2B00"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="47" cy="78" r="5" fill="#FF5A5A" opacity="0.35" />
      <circle cx="93" cy="78" r="5" fill="#FF5A5A" opacity="0.35" />
      <path
        d="M101 40c4 0 7 3 7 7s-7 11-7 11-7-7-7-11 3-7 7-7Z"
        fill="#3B82F6"
        opacity="0.85"
      />
      <defs>
        <linearGradient
          id="apricot-gradient"
          x1="30"
          y1="30"
          x2="110"
          y2="112"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFB067" />
          <stop offset="1" stopColor="#F07A2A" />
        </linearGradient>
      </defs>
    </svg>
  );
}
