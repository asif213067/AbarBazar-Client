import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface AuthShellProps {
  badgeIcon: ReactNode;
  badgeText: string;
  imageSrc: string;
  imageAlt: string;
  panelTitle: string;
  panelDescription: string;
  highlights: Array<{ icon: ReactNode; label: string }>;
  children: ReactNode;
}

export function AuthShell({
  badgeIcon,
  badgeText,
  imageSrc,
  imageAlt,
  panelTitle,
  panelDescription,
  highlights,
  children,
}: AuthShellProps) {
  const currentYear = new Date().getFullYear();

  return (
    <div className="grid min-h-screen grid-cols-1 bg-card lg:grid-cols-2">
      {/* Left Form Column */}
      <div className="flex min-h-screen flex-col justify-between px-6 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="AbarBazar Home"
            className="inline-flex shrink-0 items-center transition-opacity duration-150 hover:opacity-90"
          >
            <Image
              src="/images/logo.png"
              alt="AbarBazar — Give Good Things Another Life."
              width={160}
              height={54}
              priority
              className="h-8 w-auto object-contain"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>

        <main className="mx-auto my-8 w-full max-w-[420px]">{children}</main>

        <p className="text-xs text-muted-foreground">
          © {currentYear} AbarBazar · Give Good Things Another Life.
        </p>
      </div>

      {/* Right Visual Column */}
      <aside className="hidden flex-col justify-between bg-warm-sand px-12 py-10 lg:flex xl:px-16">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1.5 text-xs font-semibold text-on-primary-container">
            {badgeIcon}
            <span>{badgeText}</span>
          </span>
        </div>

        <div className="my-auto py-8">
          <div className="overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-sm">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface-low">
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 0vw"
                className="object-cover"
              />
            </div>
          </div>

          <h2 className="mt-8 font-display text-[28px] leading-tight text-foreground">
            {panelTitle}
          </h2>
          <p className="mt-2.5 max-w-md text-sm leading-6 text-muted-foreground">
            {panelDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
          {highlights.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span className="text-primary">{item.icon}</span>
              {item.label}
            </span>
          ))}
        </div>
      </aside>
    </div>
  );
}
