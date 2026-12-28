import type { ListingCondition } from "./marketplace";

export type AssistantMessageRole = "user" | "assistant";

export interface AssistantHistoryMessage {
  role: AssistantMessageRole;
  content: string;
}

export interface GroundedListingSummary {
  id: string;
  title: string;
  price: number;
  condition: ListingCondition;
  location: string;
  category: string | null;
  sellerName: string;
  description: string;
  imageUrl: string | null;
}

export interface AssistantChatResponse {
  reply: string;
  recommendedListings: GroundedListingSummary[];
  exactMatchFound?: boolean;
  model: string;
}

export interface AssistantChatMessage {
  id: string;
  role: AssistantMessageRole;
  content: string;
  recommendedListings?: GroundedListingSummary[];
  createdAt: string;
}

export const ASSISTANT_SUGGESTED_QUESTIONS = [
  "How do I buy a product?",
  "What payment methods are available?",
  "How can I track my order?",
  "How can I become a seller?",
  "How do I create a listing?",
  "How do refunds work?",
] as const;

export const ASSISTANT_WELCOME_MESSAGE: AssistantChatMessage = {
  id: "assistant-welcome",
  role: "assistant",
  content:
    "Hi! I'm the AbarBazar Assistant. I can help you find verified pre-owned listings or explain how buying, selling, orders, payments, refunds, and dashboards work.",
  createdAt: "",
};
