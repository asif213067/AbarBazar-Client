import { ApiRequestError, getServerBaseUrl } from "@/lib/api";
import type { ApiResponse } from "@/types/marketplace";
import type {
  PaginatedRefundRequestsResponse,
  RefundReason,
  RefundRequestItem,
  RefundRequestStatus,
} from "@/types/refund";

const base = () => getServerBaseUrl();

export async function createRefundRequest(payload: {
  orderId: string;
  reason: RefundReason;
  explanation?: string;
}): Promise<RefundRequestItem> {
  const res = await fetch(`${base()}/api/v1/refunds`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<RefundRequestItem>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not submit refund request."
    );
  }

  return json.data;
}

export async function fetchMyRefundRequests(
  page = 1,
  limit = 50
): Promise<PaginatedRefundRequestsResponse> {
  const res = await fetch(
    `${base()}/api/v1/refunds/my-requests?page=${page}&limit=${limit}`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<RefundRequestItem[]>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load your refund requests."
    );
  }

  return {
    refundRequests: Array.isArray(json.data) ? json.data : [],
    meta: json.meta ?? { page, limit, total: 0, totalPages: 0 },
  };
}

export async function fetchAdminRefundRequests(params?: {
  page?: number;
  limit?: number;
  status?: RefundRequestStatus;
}): Promise<PaginatedRefundRequestsResponse> {
  const url = new URL(`${base()}/api/v1/admin/refunds`);
  url.searchParams.set("page", String(params?.page ?? 1));
  url.searchParams.set("limit", String(params?.limit ?? 10));
  if (params?.status) {
    url.searchParams.set("status", params.status);
  }

  const res = await fetch(url.toString(), {
    credentials: "include",
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<RefundRequestItem[]>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load refund requests."
    );
  }

  return {
    refundRequests: Array.isArray(json.data) ? json.data : [],
    meta: json.meta ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 10,
      total: 0,
      totalPages: 0,
    },
  };
}

export async function approveAdminRefundRequest(
  requestId: string,
  adminNote?: string
): Promise<RefundRequestItem> {
  const res = await fetch(
    `${base()}/api/v1/admin/refunds/${encodeURIComponent(requestId)}/approve`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(adminNote ? { adminNote } : {}),
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<RefundRequestItem>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not approve refund request."
    );
  }

  return json.data;
}

export async function rejectAdminRefundRequest(
  requestId: string,
  adminNote?: string
): Promise<RefundRequestItem> {
  const res = await fetch(
    `${base()}/api/v1/admin/refunds/${encodeURIComponent(requestId)}/reject`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(adminNote ? { adminNote } : {}),
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<RefundRequestItem>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not reject refund request."
    );
  }

  return json.data;
}
