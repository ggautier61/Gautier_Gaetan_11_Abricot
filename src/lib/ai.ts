export type SuggestedTask = {
  id: string;
  title: string;
  description: string;
};

let nextId = 0;

/**
 * Propose des tâches à partir d'une description libre.
 *
 * ⚠️ Données d'exemple : aucune IA n'est appelée pour l'instant,
 * la fonction renvoie toujours les 3 tâches génériques de la maquette.
 * TODO : remplacer par l'appel à l'API IA du back-end.
 */
export async function suggestTasks(prompt: string): Promise<SuggestedTask[]> {
  void prompt;
  return Array.from({ length: 3 }, () => ({
    id: `suggestion-${++nextId}`,
    title: "Nom de la tâche",
    description: "Description de la tâche",
  }));
}
