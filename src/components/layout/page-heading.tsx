import type { ReactNode } from "react";

type PageHeadingProps = {
  title: string;
  subtitle: ReactNode;
  /** Bouton(s) affiché(s) à droite du titre. */
  action?: ReactNode;
};

/** Titre + sous-titre de page, avec une action à droite (ex. « + Créer un projet »). */
export default function PageHeading({ title, subtitle, action }: PageHeadingProps) {
  return (
    <div className="mb-12 flex flex-wrap items-start justify-between gap-6">
      <div>
        <h1 className="font-manrope mb-4 text-2xl font-semibold">{title}</h1>
        <p className="text-lg">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
