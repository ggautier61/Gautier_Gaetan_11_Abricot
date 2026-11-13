import { redirect } from "next/navigation";

// Pour l'instant, la racine du site renvoie vers la page de connexion.
export default function Home() {
  redirect("/login");
}
