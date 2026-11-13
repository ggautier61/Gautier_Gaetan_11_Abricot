import Image from "next/image";
import type { ReactNode } from "react";

type AuthLayoutProps = {
  title: string;
  backgroundSrc: string;
  footer: ReactNode;
  children: ReactNode;
};

/** Mise en page commune aux pages Connexion / Inscription. */
export default function AuthLayout({
  title,
  backgroundSrc,
  footer,
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#F9FAFB] text-[#171717]">
      {/* Colonne gauche : logo, formulaire, lien en bas */}
      <main className="flex w-full flex-col items-center px-6 py-16 md:w-[560px] md:shrink-0 md:py-[88px]">
        <Image
          src="/images/Logo-orange.svg"
          alt="Abricot"
          width={253}
          height={33}
          priority
        />

        <div className="flex w-full max-w-[283px] flex-1 flex-col justify-center py-16">
          <h1 className="font-manrope mb-8 text-center text-[40px] leading-none font-bold text-dark-orange">
            {title}
          </h1>
          {children}
        </div>

        <div className="w-full max-w-[283px]">{footer}</div>
      </main>

      {/* Colonne droite : image de fond (masquée sur mobile) */}
      <div className="relative hidden flex-1 md:block">
        <Image
          src={backgroundSrc}
          alt=""
          fill
          priority
          sizes="(min-width: 768px) calc(100vw - 560px), 0px"
          className="object-cover"
        />
      </div>
    </div>
  );
}
