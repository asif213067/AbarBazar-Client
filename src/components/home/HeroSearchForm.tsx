"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function HeroSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/listings?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/listings");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-7 flex w-full max-w-xl items-center rounded-full border border-border bg-card p-1.5 shadow-sm transition-colors focus-within:border-primary"
    >
      <span className="pl-3.5 pr-2 text-muted-foreground">
        <Search className="h-4 w-4" />
      </span>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search phones, furniture, bicycles in Dhaka..."
        aria-label="Search pre-owned products"
        className="h-9 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      <button
        type="submit"
        className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
      >
        Search
      </button>
    </form>
  );
}
