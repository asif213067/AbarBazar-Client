import { ApiRequestError, getServerBaseUrl } from "@/lib/api";
import type { BuyerOrder } from "@/types/buyer";
import type { ApiResponse } from "@/types/marketplace";
import type {
  FetchMyPaymentsParams,
  PaginatedPaymentsResponse,
  PaymentGateway,
  PaymentRecord,
} from "@/types/payment";

const base = () => getServerBaseUrl();

export async function fetchOrderById(orderId: string): Promise<BuyerOrder> {
  const res = await fetch(
    `${base()}/api/v1/orders/${encodeURIComponent(orderId)}`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<BuyerOrder>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not load order details."
    );
  }

  return json.data;
}

export async function fetchMyPayments(
  params: FetchMyPaymentsParams = {}
): Promise<PaginatedPaymentsResponse> {
  const url = new URL(`${base()}/api/v1/payments/my-payments`);
  url.searchParams.set("page", String(params.page ?? 1));
  url.searchParams.set("limit", String(params.limit ?? 10));
  if (params.status) {
    url.searchParams.set("status", params.status);
  }
  if (params.method) {
    url.searchParams.set("method", params.method);
  }

  const res = await fetch(url.toString(), {
    credentials: "include",
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<PaymentRecord[]>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load your payment history."
    );
  }

  return {
    payments: Array.isArray(json.data) ? json.data : [],
    meta: json.meta ?? {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      total: 0,
      totalPages: 0,
    },
  };
}

export async function fetchMyLatestPaymentForOrder(
  orderId: string
): Promise<PaymentRecord | null> {
  const res = await fetch(
    `${base()}/api/v1/payments/my-payments?page=1&limit=50`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<PaymentRecord[]>
  >;

  if (!res.ok || !Array.isArray(json.data)) {
    return null;
  }

  return json.data.find((payment) => payment.orderId === orderId) ?? null;
}

export async function initiateOrderPayment(
  orderId: string,
  gateway: PaymentGateway
): Promise<string> {
  const endpoint =
    gateway === "stripe"
      ? "/api/v1/payments/stripe/checkout"
      : "/api/v1/payments/sslcommerz/initiate";

  const res = await fetch(`${base()}${endpoint}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
  });

  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<{ gatewayUrl?: string; checkoutUrl?: string }>
  >;

  const redirectUrl = json.data?.gatewayUrl || json.data?.checkoutUrl;
  if (!res.ok || !redirectUrl) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not start payment session. Please try again."
    );
  }

  return redirectUrl;
}
