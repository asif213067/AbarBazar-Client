"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  LogIn,
  Minus,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { formatBDT } from "@/lib/format";
import {
  ASSISTANT_SUGGESTED_QUESTIONS,
  type AssistantChatMessage,
} from "@/types/assistant";

interface AssistantChatDialogProps {
  messages: AssistantChatMessage[];
  isSending: boolean;
  error: { message: string; status?: number; retryText?: string } | null;
  onSend: (text: string) => void;
  onRetry: () => void;
  onClose: () => void;
  onClearError: () => void;
}

export function AssistantChatDialog({
  messages,
  isSending,
  error,
  onSend,
  onRetry,
  onClose,
  onClearError,
}: AssistantChatDialogProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasUserMessages = messages.some((msg) => msg.role === "user");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, error]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput("");
    onClearError();
    onSend(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-label="AbarBazar Assistant"
      className="fixed inset-x-3 bottom-3 z-[60] flex h-[min(78dvh,560px)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:inset-x-auto sm:bottom-22 sm:right-6 sm:h-[min(560px,calc(100dvh-7rem))] sm:w-[390px]"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-warm-sand px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
            <Sparkles className="h-4 w-4" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-display text-base leading-tight text-foreground">
              AbarBazar Assistant
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Online · Marketplace Support
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Minimize assistant"
            title="Minimize"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            title="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div key={msg.id} className="space-y-2">
              <div
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    isUser
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm border border-border/70 bg-surface-low text-foreground"
                  }`}
                >
                  {msg.content}
                </div>
              </div>

              {!isUser &&
              msg.recommendedListings &&
              msg.recommendedListings.length > 0 ? (
                <div className="space-y-2 pl-1">
                  {msg.recommendedListings.slice(0, 3).map((item) => (
                    <Link
                      key={item.id}
                      href={`/listings/${item.id}`}
                      className="flex items-center gap-3 rounded-xl border border-border bg-card p-2 transition-colors hover:border-primary"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-low">
                        <MarketplaceImage
                          src={item.imageUrl || "/images/homepage-banner.png"}
                          alt={item.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          <span className="font-mono font-semibold text-primary">
                            {formatBDT(item.price)}
                          </span>{" "}
                          · {item.location}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}

        {/* Suggested Questions */}
        {!hasUserMessages && !isSending ? (
          <div className="pt-1">
            <p className="mb-2 text-[11px] font-medium text-muted-foreground">
              Quick questions:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ASSISTANT_SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => onSend(question)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-[11px] font-medium text-foreground transition-colors hover:border-primary hover:bg-primary-container/30 hover:text-primary"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Typing Indicator */}
        {isSending ? (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-border/70 bg-surface-low px-3.5 py-2.5 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
              <span className="ml-1">Thinking...</span>
            </div>
          </div>
        ) : null}

        {/* Error & Retry */}
        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-xs text-destructive"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <div className="min-w-0 flex-1 space-y-2">
                <p className="leading-relaxed">
                  {error.status === 401
                    ? "Please sign in to chat with the AbarBazar Assistant."
                    : error.message}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {error.status === 401 ? (
                    <Link
                      href="/login"
                      onClick={onClose}
                      className="inline-flex h-7 items-center gap-1 rounded-lg bg-primary px-2.5 text-[11px] font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      <LogIn className="h-3 w-3" />
                      Log In
                    </Link>
                  ) : null}
                  {error.retryText ? (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-destructive/30 bg-card px-2.5 text-[11px] font-semibold text-destructive hover:bg-destructive/10"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Retry
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div ref={endRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-border/70 bg-card px-3 py-2.5"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isSending}
          maxLength={1000}
          placeholder="Ask about listings, orders, payments..."
          aria-label="Message AbarBazar Assistant"
          className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-surface-low px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isSending || input.trim().length < 2}
          aria-label="Send message"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
