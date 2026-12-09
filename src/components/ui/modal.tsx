"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type ModalProps = {
  /** Affiche le bouton d'ouverture ; reçoit la fonction `open`. */
  renderTrigger?: (open: () => void) => ReactNode;
  title: ReactNode;
  /** Appelé à chaque fermeture (croix, Échap, clic sur le fond) : utile pour vider un formulaire. */
  onClose?: () => void;
  /** Contenu de la modale ; reçoit la fonction `close`. */
  children: (close: () => void) => ReactNode;
  /** Classes du conteneur interne (hauteur, mise en page…). */
  contentClassName?: string;
  /** Mode contrôlé : état d'ouverture. */
  open?: boolean;
  /** Mode contrôlé : notifié à l'ouverture/fermeture. */
  onOpenChange?: (open: boolean) => void;
};

/**
 * Modale basée sur l'élément natif <dialog> : fond assombri, fermeture avec Échap,
 * focus clavier gardé dans la modale.
 */
export default function Modal({
  renderTrigger,
  title,
  onClose,
  children,
  contentClassName = "",
  open: controlledOpen,
  onOpenChange,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen = controlledOpen ?? uncontrolledOpen;

  function setOpen(next: boolean) {
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  // Synchronise l'état React avec l'élément <dialog> du navigateur.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const open = () => setOpen(true);
  const close = () => setOpen(false);

  return (
    <>
      {renderTrigger?.(open)}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        // Déclenché par Échap, par la croix ou par close() : on remet l'état à jour.
        onClose={() => {
          setOpen(false);
          onClose?.();
        }}
        // Clic sur le fond assombri (en dehors du contenu) : ferme la modale.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-[600px] rounded-[10px] bg-white p-0 text-[#171717] backdrop:bg-black/40"
      >
        <div className={`relative px-6 py-14 md:px-[56px] ${contentClassName}`}>
          <button
            type="button"
            aria-label="Fermer"
            onClick={close}
            className="absolute top-6 right-6 flex size-8 items-center justify-center rounded-full text-grey-600 hover:bg-grey-200"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>

          <h2
            id={titleId}
            className="font-manrope mb-10 flex items-center gap-3 text-2xl font-semibold"
          >
            {title}
          </h2>

          {children(close)}
        </div>
      </dialog>
    </>
  );
}
