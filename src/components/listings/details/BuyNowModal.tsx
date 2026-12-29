"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreditCard, Loader2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getServerBaseUrl } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { ApiResponse, Listing } from "@/types/marketplace";

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  phone: z.string().trim().min(6, "Valid phone number is required").max(25),
  addressLine: z.string().trim().min(5, "Delivery address is required").max(300),
  city: z.string().trim().min(2, "City is required").max(100),
  postalCode: z.string().trim().max(20).optional(),
  notes: z.string().trim().max(500).optional(),
  gateway: z.enum(["sslcommerz", "stripe"]),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface BuyNowModalProps {
  listing: Listing;
  open: boolean;
  onClose: () => void;
  defaultName?: string;
}

export function BuyNowModal({
  listing,
  open,
  onClose,
  defaultName = "",
}: BuyNowModalProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "Dhaka",
      postalCode: "",
      notes: "",
      gateway: "sslcommerz",
    },
  });

  const selectedGateway = watch("gateway");

  if (!open) return null;

  const onSubmit = async (values: CheckoutFormValues) => {
    setSubmitting(true);
    try {
      // 1. Create pending order using backend-verified listing price
      const orderRes = await fetch(`${getServerBaseUrl()}/api/v1/orders`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          shippingAddress: {
            fullName: values.fullName,
            phone: values.phone,
            addressLine: values.addressLine,
            city: values.city,
            ...(values.postalCode ? { postalCode: values.postalCode } : {}),
            ...(values.notes ? { notes: values.notes } : {}),
          },
        }),
      });

      const orderJson = (await orderRes.json()) as ApiResponse<{ id: string }>;
      if (!orderRes.ok || !orderJson.data?.id) {
        toast.error(orderJson.message || "Could not create order.");
        return;
      }

      const orderId = orderJson.data.id;

      // 2. Initiate payment through the selected gateway
      const initEndpoint =
        values.gateway === "stripe"
          ? "/api/v1/payments/stripe/checkout"
          : "/api/v1/payments/sslcommerz/initiate";

      const payRes = await fetch(`${getServerBaseUrl()}${initEndpoint}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const payJson = (await payRes.json()) as ApiResponse<{
        gatewayUrl?: string;
        checkoutUrl?: string;
      }>;

      const redirectUrl = payJson.data?.gatewayUrl || payJson.data?.checkoutUrl;
      if (payRes.ok && redirectUrl) {
        window.location.href = redirectUrl;
        return;
      }

      toast.info(
        payJson.message ||
          "Order created! Payment gateway is currently unavailable — you can complete payment from My Orders."
      );
      onClose();
      router.push(`/dashboard/buyer/orders`);
      router.refresh();
    } catch {
      toast.error("Unable to complete checkout right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="buy-now-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2
              id="buy-now-title"
              className="font-display text-2xl text-foreground"
            >
              Complete Your Order
            </h2>
            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
              {listing.title} ·{" "}
              <span className="font-mono font-semibold text-foreground">
                {formatBDT(listing.price)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-surface-low hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-name"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Full Name *
              </label>
              <input
                id="checkout-name"
                type="text"
                className="h-10 w-full rounded-lg border border-border bg-surface-low px-3 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                {...register("fullName")}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.fullName.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="checkout-phone"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Phone *
              </label>
              <input
                id="checkout-phone"
                type="tel"
                placeholder="017XX-XXXXXX"
                className="h-10 w-full rounded-lg border border-border bg-surface-low px-3 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                {...register("phone")}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-address"
              className="mb-1 block text-xs font-semibold text-foreground"
            >
              Delivery Address *
            </label>
            <input
              id="checkout-address"
              type="text"
              placeholder="House, Road, Area"
              className="h-10 w-full rounded-lg border border-border bg-surface-low px-3 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
              {...register("addressLine")}
            />
            {errors.addressLine && (
              <p className="mt-1 text-xs text-destructive">
                {errors.addressLine.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-city"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                City *
              </label>
              <input
                id="checkout-city"
                type="text"
                className="h-10 w-full rounded-lg border border-border bg-surface-low px-3 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                {...register("city")}
              />
              {errors.city && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.city.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="checkout-postal"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Postal Code
              </label>
              <input
                id="checkout-postal"
                type="text"
                placeholder="Optional"
                className="h-10 w-full rounded-lg border border-border bg-surface-low px-3 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                {...register("postalCode")}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-notes"
              className="mb-1 block text-xs font-semibold text-foreground"
            >
              Delivery Notes
            </label>
            <textarea
              id="checkout-notes"
              rows={2}
              placeholder="Optional instructions for the seller or courier"
              className="w-full rounded-lg border border-border bg-surface-low px-3 py-2 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
              {...register("notes")}
            />
          </div>

          {/* Payment Method */}
          <div>
            <span className="mb-2 block text-xs font-semibold text-foreground">
              Select Payment Gateway *
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setValue("gateway", "sslcommerz")}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  selectedGateway === "sslcommerz"
                    ? "border-primary bg-primary-container/50"
                    : "border-border bg-surface-low hover:border-outline-variant"
                }`}
              >
                <span className="block text-xs font-semibold text-foreground">
                  SSLCommerz
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  bKash, Nagad &amp; Cards
                </span>
              </button>
              <button
                type="button"
                onClick={() => setValue("gateway", "stripe")}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  selectedGateway === "stripe"
                    ? "border-primary bg-primary-container/50"
                    : "border-border bg-surface-low hover:border-outline-variant"
                }`}
              >
                <span className="flex items-center gap-1 text-xs font-semibold text-foreground">
                  <CreditCard className="h-3.5 w-3.5" />
                  Stripe
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  International Card (Test)
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-surface-low px-3 py-2 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
            <span>
              Final payable amount ({formatBDT(listing.price)}) is verified
              securely on the AbarBazar backend.
            </span>
          </div>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-11 flex-1 rounded-lg border-border"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="h-11 flex-1 rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Proceed to Pay
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
