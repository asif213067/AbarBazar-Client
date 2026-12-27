"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    question: "How does seller approval work on AbarBazar?",
    answer:
      "New sellers submit a short application with their business details and supporting document. Our admin team reviews each application and approves eligible accounts before they can publish listings.",
  },
  {
    question: "How are product listings moderated?",
    answer:
      "Every newly submitted listing starts in pending status and is reviewed by an administrator for clear information, accurate condition labels, and fair BDT pricing before appearing publicly.",
  },
  {
    question: "What is the safest way to pay for an item?",
    answer:
      "Always complete payments through AbarBazar's verified checkout flow (SSLCommerz or Stripe test mode) so your order status and payment verification are recorded securely on the backend.",
  },
  {
    question: "Can the AbarBazar Assistant help me find products?",
    answer:
      "Yes! The AbarBazar Assistant searches real approved and available listings in our marketplace database to help you discover items, compare options, and answer general platform questions.",
  },
];

export function ContactFaq() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="text-center">
        <h2 className="font-display text-[26px] text-foreground sm:text-[34px]">
          Frequently Asked Questions
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Quick answers to common questions from buyers and sellers across
          Bangladesh.
        </p>
      </div>

      <div className="mt-8 space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              className="overflow-hidden rounded-xl border border-border bg-card transition-colors"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-surface-low/60"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-primary transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-border/60 px-5 pb-4 pt-3 text-sm leading-6 text-muted-foreground">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
