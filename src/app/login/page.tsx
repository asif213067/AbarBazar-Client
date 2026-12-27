import type { Metadata } from "next";
import { Banknote, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login — AbarBazar",
  description:
    "Sign in with your AbarBazar account to manage saved listings, orders, and seller tools.",
};

export default function LoginPage() {
  return (
    <AuthShell
      badgeIcon={<ShieldCheck className="h-3.5 w-3.5" />}
      badgeText="Trusted Community Marketplace"
      imageSrc="/images/login-banner.png"
      imageAlt="Curated pre-owned electronics, books, and teak chair on AbarBazar"
      panelTitle="Give Good Things Another Life."
      panelDescription="One account for buying verified pre-owned finds and managing your seller listings across Bangladesh."
      highlights={[
        {
          icon: <ShieldCheck className="h-3.5 w-3.5" />,
          label: "Moderated Listings",
        },
        {
          icon: <Banknote className="h-3.5 w-3.5" />,
          label: "Transparent ৳ BDT Pricing",
        },
      ]}
    >
      <LoginForm />
    </AuthShell>
  );
}
