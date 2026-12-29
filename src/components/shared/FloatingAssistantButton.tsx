"use client";

import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { ApiRequestError } from "@/lib/api";
import { sendAssistantMessage } from "@/lib/assistant-api";
import {
  ASSISTANT_WELCOME_MESSAGE,
  type AssistantChatMessage,
  type AssistantHistoryMessage,
} from "@/types/assistant";
import { AssistantChatDialog } from "./AssistantChatDialog";

const MAX_CLIENT_HISTORY = 6;
export const OPEN_ASSISTANT_EVENT = "abarbazar:open-assistant";

export function FloatingAssistantButton() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<AssistantChatMessage[]>([
    ASSISTANT_WELCOME_MESSAGE,
  ]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<{
    message: string;
    status?: number;
    retryText?: string;
  } | null>(null);

  useEffect(() => {
    const handleOpenAssistant = () => setOpen(true);
    window.addEventListener(OPEN_ASSISTANT_EVENT, handleOpenAssistant);
    return () => {
      window.removeEventListener(OPEN_ASSISTANT_EVENT, handleOpenAssistant);
    };
  }, []);

  const sendMessage = async (rawText: string, skipAppendUser = false) => {
    const text = rawText.trim();
    if (text.length < 2 || isSending) return;

    const history: AssistantHistoryMessage[] = messages
      .filter((msg) => msg.id !== ASSISTANT_WELCOME_MESSAGE.id)
      .slice(-MAX_CLIENT_HISTORY)
      .map((msg) => ({
        role: msg.role,
        content: msg.content.slice(0, 800),
      }));

    if (!skipAppendUser) {
      setMessages((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}`,
          role: "user",
          content: text,
          createdAt: new Date().toISOString(),
        },
      ]);
    }

    setError(null);
    setIsSending(true);

    try {
      const response = await sendAssistantMessage({ message: text, history });
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: response.reply,
          recommendedListings:
            response.exactMatchFound === true
              ? response.recommendedListings
              : undefined,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError({
        message:
          err instanceof Error
            ? err.message
            : "Unable to get a response right now. Please try again.",
        status: err instanceof ApiRequestError ? err.status : undefined,
        retryText: text,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleRetry = () => {
    if (!error?.retryText) return;
    void sendMessage(error.retryText, true);
  };

  return (
    <>
      {open ? (
        <AssistantChatDialog
          messages={messages}
          isSending={isSending}
          error={error}
          onSend={(text) => void sendMessage(text)}
          onRetry={handleRetry}
          onClose={() => setOpen(false)}
          onClearError={() => setError(null)}
        />
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={
          open ? "Close AbarBazar Assistant" : "Open AbarBazar Assistant"
        }
        aria-expanded={open}
        title={open ? "Close AbarBazar Assistant" : "Open AbarBazar Assistant"}
        className="fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-primary-container/50 bg-primary text-primary-foreground shadow-lg ring-1 ring-black/5 transition-all duration-150 hover:-translate-y-0.5 hover:scale-105 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:bottom-6 sm:right-6 sm:h-13 sm:w-13"
      >
        {open ? (
          <X className="h-5 w-5" strokeWidth={2} />
        ) : (
          <Sparkles className="h-5 w-5" strokeWidth={2} />
        )}
      </button>
    </>
  );
}
