export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  isActive: boolean;
}

export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "active"
  | "sold";

export interface ListingImage {
  url: string;
  fileId: string | null;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  images: ListingImage[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  seller: {
    id: string;
    name: string;
    businessName: string | null;
    profileImage: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}
