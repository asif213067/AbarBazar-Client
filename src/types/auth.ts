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

export function canUserPurchase(
  user: SessionUserProfile | null | undefined
): boolean {
  if (!user || user.isBanned) return false;
  if (user.role === "user") return true;
  return user.role === "seller" && user.sellerStatus === "approved";
}

export function getPurchaseRestrictionMessage(
  user: SessionUserProfile | null | undefined
): string | null {
  if (!user) return null;
  if (user.isBanned) {
    return "Your account has been banned and cannot purchase listings.";
  }
  if (user.role === "admin") {
    return "Administrators cannot purchase listings or initiate checkout.";
  }
  if (user.role === "seller" && user.sellerStatus !== "approved") {
    if (user.sellerStatus === "rejected") {
      return "Your seller account was rejected and cannot purchase listings right now.";
    }
    return "Your seller account is pending approval and cannot purchase listings yet.";
  }
  return null;
}
