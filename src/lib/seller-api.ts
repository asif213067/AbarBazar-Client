import { ApiRequestError, getServerBaseUrl } from "@/lib/api";
import type { OrderStatus } from "@/types/buyer";
import type {
  ApiResponse,
  Listing,
  ListingImage,
  ListingStatus,
  PaginatedListingsResponse,
} from "@/types/marketplace";
import type {
  CreateListingPayload,
  ImageKitUploadAuthParams,
  PaginatedSellerOrdersResponse,
  SellerOrder,
  SellerOverviewAnalytics,
  UpdateListingPayload,
} from "@/types/seller";

const base = () => getServerBaseUrl();

export async function fetchSellerOverview(
  months = 6
): Promise<SellerOverviewAnalytics> {
  const res = await fetch(
    `${base()}/api/v1/analytics/seller/overview?months=${months}`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<SellerOverviewAnalytics>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load seller analytics."
    );
  }

  return json.data;
}

export async function fetchMySellerListings(params?: {
  page?: number;
  limit?: number;
  status?: ListingStatus;
}): Promise<PaginatedListingsResponse> {
  const url = new URL(`${base()}/api/v1/listings/my-listings`);
  url.searchParams.set("page", String(params?.page ?? 1));
  url.searchParams.set("limit", String(params?.limit ?? 50));
  if (params?.status) {
    url.searchParams.set("status", params.status);
  }

  const res = await fetch(url.toString(), {
    credentials: "include",
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<Listing[]>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load your listings."
    );
  }

  return {
    listings: Array.isArray(json.data) ? json.data : [],
    meta: json.meta ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 50,
      total: 0,
      totalPages: 0,
    },
  };
}

export async function createSellerListing(
  payload: CreateListingPayload
): Promise<Listing> {
  const res = await fetch(`${base()}/api/v1/listings`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<Listing>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not create listing."
    );
  }

  return json.data;
}

export async function updateSellerListing(
  listingId: string,
  payload: UpdateListingPayload
): Promise<Listing> {
  const res = await fetch(
    `${base()}/api/v1/listings/${encodeURIComponent(listingId)}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<Listing>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not update listing."
    );
  }

  return json.data;
}

export async function deleteSellerListing(listingId: string): Promise<void> {
  const res = await fetch(
    `${base()}/api/v1/listings/${encodeURIComponent(listingId)}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  if (!res.ok) {
    const json = (await res.json().catch(() => ({}))) as Partial<
      ApiResponse<unknown>
    >;
    throw new ApiRequestError(
      res.status,
      json.message || "Could not delete listing."
    );
  }
}

export async function fetchSellerOrders(params?: {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}): Promise<PaginatedSellerOrdersResponse> {
  const url = new URL(`${base()}/api/v1/seller/orders`);
  url.searchParams.set("page", String(params?.page ?? 1));
  url.searchParams.set("limit", String(params?.limit ?? 50));
  if (params?.status) {
    url.searchParams.set("status", params.status);
  }

  const res = await fetch(url.toString(), {
    credentials: "include",
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<SellerOrder[]>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load seller orders."
    );
  }

  return {
    orders: Array.isArray(json.data) ? json.data : [],
    meta: json.meta ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 50,
      total: 0,
      totalPages: 0,
    },
  };
}

export async function shipSellerOrder(orderId: string): Promise<SellerOrder> {
  const res = await fetch(
    `${base()}/api/v1/orders/${encodeURIComponent(orderId)}/ship`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<SellerOrder>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not mark order as shipped."
    );
  }

  return json.data;
}

export async function fetchImageKitUploadAuth(): Promise<ImageKitUploadAuthParams> {
  const res = await fetch(`${base()}/api/v1/media/imagekit-auth`, {
    credentials: "include",
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<ImageKitUploadAuthParams>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "ImageKit upload service is unavailable."
    );
  }

  return json.data;
}

export async function uploadImageToImageKit(
  file: File
): Promise<ListingImage> {
  const authParams = await fetchImageKitUploadAuth();

  if (
    !authParams.publicKey ||
    !authParams.signature ||
    !authParams.token ||
    !Number.isFinite(authParams.expire)
  ) {
    throw new Error(
      "ImageKit upload authentication parameters are incomplete. Please check server configuration."
    );
  }

  if (authParams.expire <= Math.floor(Date.now() / 1000)) {
    throw new Error(
      "ImageKit upload token has expired. Please try uploading again."
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("fileName", file.name);
  formData.append("publicKey", authParams.publicKey);
  formData.append("signature", authParams.signature);
  formData.append("expire", String(authParams.expire));
  formData.append("token", authParams.token);
  formData.append("useUniqueFileName", "true");
  formData.append("folder", "/abarbazar/listings");

  const uploadRes = await fetch(
    "https://upload.imagekit.io/api/v1/files/upload",
    {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    }
  );

  const rawText = await uploadRes.text().catch(() => "");
  let uploadJson: {
    url?: string;
    fileId?: string;
    message?: string;
    help?: string;
  } = {};

  if (rawText) {
    try {
      uploadJson = JSON.parse(rawText) as typeof uploadJson;
    } catch {
      uploadJson = {};
    }
  }

  if (!uploadRes.ok || !uploadJson.url) {
    if (uploadRes.status === 403 && !uploadJson.message) {
      throw new Error(
        "ImageKit rejected the upload (HTTP 403 Forbidden). Please verify your ImageKit account credentials and client-side upload settings, or paste an image URL instead."
      );
    }

    throw new Error(
      uploadJson.message ||
        `Failed to upload image to ImageKit (HTTP ${uploadRes.status}).`
    );
  }

  return {
    url: uploadJson.url,
    fileId: uploadJson.fileId ?? null,
  };
}

const IMAGE_UPLOAD_TIMEOUT_MS = 45_000;

export interface ImageUploadOptions {
  onProgress?: (percent: number) => void;
  timeoutMs?: number;
}

export function uploadImageToImgBB(
  file: File,
  options: ImageUploadOptions = {}
): Promise<ListingImage> {
  const formData = new FormData();
  formData.append("image", file, file.name);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${base()}/api/v1/media/upload`);
    xhr.withCredentials = true;
    xhr.timeout = options.timeoutMs ?? IMAGE_UPLOAD_TIMEOUT_MS;

    xhr.upload.addEventListener("progress", (event) => {
      if (!event.lengthComputable || event.total <= 0) return;
      options.onProgress?.(
        Math.min(100, Math.round((event.loaded / event.total) * 100))
      );
    });

    xhr.addEventListener("load", () => {
      let json: Partial<ApiResponse<ListingImage>> = {};
      try {
        json = JSON.parse(xhr.responseText) as Partial<
          ApiResponse<ListingImage>
        >;
      } catch {
        json = {};
      }

      if (xhr.status < 200 || xhr.status >= 300 || !json.data?.url) {
        reject(
          new ApiRequestError(
            xhr.status,
            json.message || "Failed to upload image."
          )
        );
        return;
      }

      options.onProgress?.(100);
      resolve({
        url: json.data.url,
        fileId: json.data.fileId ?? null,
      });
    });

    xhr.addEventListener("error", () => {
      reject(
        new ApiRequestError(
          0,
          "Failed to upload image. Please check your connection and try again."
        )
      );
    });

    xhr.addEventListener("timeout", () => {
      reject(
        new ApiRequestError(
          408,
          "Image upload timed out. Please check your connection and try again."
        )
      );
    });

    xhr.addEventListener("abort", () => {
      reject(new ApiRequestError(0, "Image upload was canceled."));
    });

    xhr.send(formData);
  });
}
