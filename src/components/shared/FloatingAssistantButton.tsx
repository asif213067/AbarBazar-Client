import Link from "next/link";
import { Sparkles } from "lucide-react";

export function FloatingAssistantButton() {
  return (
    <Link
      href="/assistant"
      aria-label="Open AbarBazar Assistant"
      title="Open AbarBazar Assistant"
      className="fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-primary-container/50 bg-primary text-primary-foreground shadow-lg ring-1 ring-black/5 transition-all duration-150 hover:-translate-y-0.5 hover:scale-105 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:bottom-6 sm:right-6 sm:h-13 sm:w-13"
    >
      <Sparkles className="h-5 w-5" strokeWidth={2} />
    </Link>
  );
}
