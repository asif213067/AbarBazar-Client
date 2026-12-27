import { Suspense } from "react";
import type { Metadata } from "next";
import { MapPin, Recycle, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account — AbarBazar",
  description:
    "Join AbarBazar to discover verified pre-owned products or apply to sell with your local community.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      badgeIcon={<Recycle className="h-3.5 w-3.5" />}
      badgeText="Sustainable Second-Hand Shopping"
      imageSrc="/images/registration-banner.png"
      imageAlt="Pre-owned camera, watch, books, and tote bag on a wooden table"
      panelTitle="Join a trustworthy local marketplace."
      panelDescription="Buy with confidence from verified neighbors or apply to become an approved seller on the same AbarBazar account."
      highlights={[
        {
          icon: <ShieldCheck className="h-3.5 w-3.5" />,
          label: "Admin-Approved Sellers",
        },
        {
          icon: <MapPin className="h-3.5 w-3.5" />,
          label: "64 Districts in Bangladesh",
        },
      ]}
    >
      <Suspense fallback={null}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
