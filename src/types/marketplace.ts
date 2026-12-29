export type ListingSortOption =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "most_viewed";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ListingsQueryParams {
  search?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  condition?: ListingCondition;
  location?: string;
  sort?: ListingSortOption;
  page?: number;
  limit?: number;
}

export interface PaginatedListingsResponse {
  listings: Listing[];
  meta: PaginationMeta;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ReviewItem {
  id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  reviewer: {
    id: string;
    name: string;
    profileImage: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface RatingSummary {
  averageRating: number;
  totalReviews: number;
}

export interface ReviewsResponse {
  reviews: ReviewItem[];
  summary: RatingSummary;
  meta: PaginationMeta;
}

export interface WishlistItem {
  id: string;
  userId: string;
  listingId: string;
  isAvailable: boolean;
  isDeleted: boolean;
  listing: {
    id: string;
    title: string;
    price: number;
    images: ListingImage[];
    condition: ListingCondition;
    location: string;
    status: ListingStatus;
    isFeatured: boolean;
    isAvailable: boolean;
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
  } | null;
  createdAt: string;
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
  | "sold"
  | "removed";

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
  rejectionReason?: string | null;
  removalReason?: string | null;
  removedBy?: string | null;
  removedAt?: string | null;
  restoredBy?: string | null;
  restoredAt?: string | null;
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
