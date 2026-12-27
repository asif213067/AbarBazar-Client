import type { ReactNode } from "react";
import { SellerDashboardShell } from "@/components/dashboard/seller/SellerDashboardShell";

export default function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <SellerDashboardShell>{children}</SellerDashboardShell>;
}
