import Link from "next/link";
import { Sparkles } from "lucide-react";

export function FloatingAssistantButton() {
  return (
    <Link
      href="/assistant"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-all duration-150 hover:-translate-y-0.5 hover:bg-primary/90"
    >
      <Sparkles className="h-4 w-4" />
      <span>Bechedaw Assistant</span>
    </Link>
  );
}
