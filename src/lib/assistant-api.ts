import { ApiRequestError, getServerBaseUrl } from "@/lib/api";
import type {
  AssistantChatResponse,
  AssistantHistoryMessage,
} from "@/types/assistant";
import type { ApiResponse } from "@/types/marketplace";

const base = () => getServerBaseUrl();

export async function sendAssistantMessage(payload: {
  message: string;
  history: AssistantHistoryMessage[];
}): Promise<AssistantChatResponse> {
  const res = await fetch(`${base()}/api/v1/ai-assistant/chat`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<AssistantChatResponse>
  >;

  if (!res.ok || !json.data?.reply) {
    throw new ApiRequestError(
      res.status,
      json.message || "Unable to reach AbarBazar Assistant right now."
    );
  }

  return json.data;
}
