import "server-only";

import {
  Gemini as ChatModel,
  GeminiEmbedding as EmbeddingModel,
  type GeminiConfig,
  type GeminiEmbeddingOptions,
} from "@llamaindex/google";
import { AiError } from "./errors";

const DEFAULT_CHAT_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_EMBEDDING_MODEL = "gemini-embedding-001";

type ChatModelId = NonNullable<GeminiConfig["model"]>;
type EmbeddingModelId = NonNullable<GeminiEmbeddingOptions["model"]>;

let chatModel: ChatModel | undefined;
let embeddingModel: EmbeddingModel | undefined;

function getApiKey() {
  const apiKey = process.env.AI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();
  if (!apiKey) {
    throw new AiError("missing_key", "La variable AI_API_KEY n'est pas configurée");
  }
  return apiKey;
}

export function getChatModel() {
  chatModel ??= new ChatModel({
    apiKey: getApiKey(),
    model: (process.env.AI_MODEL?.trim() || DEFAULT_CHAT_MODEL) as unknown as ChatModelId,
    temperature: 0.3,
  });
  return chatModel;
}

export function getEmbeddingModel() {
  embeddingModel ??= new EmbeddingModel({
    apiKey: getApiKey(),
    model: (process.env.AI_EMBEDDING_MODEL?.trim() ||
      DEFAULT_EMBEDDING_MODEL) as unknown as EmbeddingModelId,
  });
  return embeddingModel;
}
