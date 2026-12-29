"use client";

import type { ReactNode } from "react";
import { OPEN_ASSISTANT_EVENT } from "@/components/shared/FloatingAssistantButton";

interface OpenAssistantButtonProps {
  children: ReactNode;
  className?: string;
}

export function OpenAssistantButton({
  children,
  className,
}: OpenAssistantButtonProps) {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent(OPEN_ASSISTANT_EVENT));
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
