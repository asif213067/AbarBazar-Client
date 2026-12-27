import type { Metadata } from "next";
import { CategoriesClient } from "@/components/categories/CategoriesClient";
import { FloatingAssistantButton } from "@/components/shared/FloatingAssistantButton";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

export const metadata: Metadata = {
  title: "Categories — AbarBazar",
  description:
    "Browse active pre-owned marketplace categories across Bangladesh on AbarBazar.",
};

export default function CategoriesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <CategoriesClient />
      </main>
      <SiteFooter />
      <FloatingAssistantButton />
    </div>
  );
}
