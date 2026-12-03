import type { ChatMessage } from "llamaindex";
import { getFullName, type ProjectDetail } from "../projects";

type BuildPromptParams = {
  prompt: string;
  context: string;
  project: ProjectDetail;
  today: string;
  /** Consigne ajoutée lors d'une nouvelle tentative après une réponse invalide. */
  correction?: string;
};

export function buildTaskMessages({
  prompt,
  context,
  project,
  today,
  correction,
}: BuildPromptParams): ChatMessage[] {
  const members = [project.owner, ...project.members]
    .map((member) => `- ${member.id} : ${getFullName(member)}`)
    .join("\n");

  const system = [
    "Tu es un assistant spécialisé en gestion de projet.",
    "À partir du contexte d'un projet et de la demande de l'utilisateur, propose de nouvelles tâches concrètes.",
    "Règles :",
    "- Réponds UNIQUEMENT par un tableau JSON valide, sans texte, sans commentaire et sans balises Markdown.",
    "- Propose entre 3 et 5 tâches.",
    "- Rédige en français, avec un titre court et explicite (2 à 120 caractères).",
    "- La description est optionnelle (1000 caractères maximum) et décrit le résultat attendu.",
    "- priority vaut exactement l'une de ces valeurs : LOW, MEDIUM, HIGH, URGENT.",
    "- dueDate est optionnelle, au format YYYY-MM-DD, cohérente avec la date du jour.",
    "- assigneeIds est optionnel : uniquement des identifiants de membres fournis.",
    "- Ne propose pas de tâche déjà présente dans le contexte.",
    'Format attendu : [{"title":"...","description":"...","priority":"MEDIUM","dueDate":"2026-03-15","assigneeIds":["id"]}]',
    correction ? `Important : ${correction}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const user = [
    `Date du jour : ${today}`,
    "",
    "Contexte du projet (extraits pertinents) :",
    context || "(aucun contexte disponible)",
    "",
    "Membres du projet (id : nom) :",
    members || "(aucun membre)",
    "",
    "Demande de l'utilisateur :",
    prompt,
  ].join("\n");

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}
