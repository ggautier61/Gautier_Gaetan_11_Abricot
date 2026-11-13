import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-white">
      <div className="flex h-[68px] w-full items-center justify-between px-6 md:px-8">
        <Image src="/images/Logo-black.svg" alt="Abricot" width={101} height={13} />
        <p>Abricot 2025</p>
      </div>
    </footer>
  );
}
