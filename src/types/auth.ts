export type UserRole = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";

export interface SessionUserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  profileImage: string | null;
  role: UserRole;
  sellerStatus: SellerStatus | null;
  businessName: string | null;
  isBanned: boolean;
}

export function getUserInitials(name: string, email: string): string {
  const source = name.trim() || email.trim();
  if (!source) return "U";

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function getRoleLabel(user: SessionUserProfile): string {
  if (user.role === "admin") return "Admin";
  if (user.role === "seller" && user.sellerStatus === "approved") {
    return "Seller";
  }
  return "Buyer";
}

export function getDashboardLinks(user: SessionUserProfile): Array<{
  href: string;
  label: string;
  key: string;
}> {
  if (user.role === "admin") {
    return [
      { key: "admin", href: "/dashboard/admin", label: "Admin Dashboard" },
    ];
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return [
      { key: "seller", href: "/dashboard/seller", label: "Seller Dashboard" },
      { key: "buyer", href: "/dashboard/buyer", label: "Buyer Dashboard" },
    ];
  }

  return [{ key: "buyer", href: "/dashboard/buyer", label: "Buyer Dashboard" }];
}
