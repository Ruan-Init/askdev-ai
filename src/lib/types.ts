export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

/** "demo" = built-in mock answers (no API key). "openai" = live OpenAI answers. */
export type AiMode = "demo" | "openai";
