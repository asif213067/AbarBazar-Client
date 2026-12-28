import { Suspense } from "react";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { PaymentResultCard } from "@/components/payment/PaymentResultCard";
import { PaymentResultClient } from "@/components/payment/PaymentResultClient";

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <Suspense
          fallback={
            <PaymentResultCard
              tone="loading"
              title="Verifying Payment Status"
              description="Checking your order and payment records with AbarBazar..."
            />
          }
        >
          <PaymentResultClient mode="success" />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
