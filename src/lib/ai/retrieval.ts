import "server-only";

import { Document, MetadataMode, Settings, VectorStoreIndex } from "llamaindex";
import { getFullName, type ProjectDetail } from "../projects";
import { getEmbeddingModel } from "./config";

/** Transforme le projet (description + tâches) en documents indexables. */
export function buildProjectDocuments(project: ProjectDetail): Document[] {
  const memberNames = [project.owner, ...project.members].map(getFullName).join(", ");

  const documents = [
    new Document({
      text: [
        `Projet : ${project.name}`,
        `Description : ${project.description || "(aucune)"}`,
        `Membres : ${memberNames || "(aucun)"}`,
      ].join("\n"),
    }),
  ];

  for (const task of project.tasks) {
    const assignees = task.assignees.map(getFullName).join(", ");
    documents.push(
      new Document({
        text: [
          `Tâche existante : ${task.title}`,
          `Description : ${task.description || "(aucune)"}`,
          `Statut : ${task.status}`,
          `Échéance : ${task.dueDate}`,
          `Assignée à : ${assignees || "personne"}`,
        ].join("\n"),
      })
    );
  }

  return documents;
}

/** Contexte complet, utilisé si l'indexation vectorielle échoue. */
export function buildProjectContextText(project: ProjectDetail): string {
  return buildProjectDocuments(project)
    .map((document) => document.getContent(MetadataMode.NONE))
    .join("\n\n---\n\n");
}

/** Récupère les extraits du projet les plus proches de la demande (RAG). */
export async function retrieveProjectContext(
  project: ProjectDetail,
  query: string,
  topK = 6
): Promise<string> {
  const documents = buildProjectDocuments(project);
  Settings.embedModel = getEmbeddingModel();

  const index = await VectorStoreIndex.fromDocuments(documents);
  const retriever = index.asRetriever({
    similarityTopK: Math.min(topK, documents.length),
  });

  const nodes = await retriever.retrieve({ query });
  return nodes
    .map((node) => node.node.getContent(MetadataMode.NONE))
    .join("\n\n---\n\n");
}
