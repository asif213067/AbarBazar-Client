import { getUserInitials } from "@/types/auth";

export function AdminAvatar({
  name,
  email,
  image,
  size = "sm",
}: {
  name: string;
  email: string;
  image?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const initials = getUserInitials(name, email);
  const sizeClass =
    size === "lg"
      ? "h-12 w-12 text-sm"
      : size === "md"
        ? "h-10 w-10 text-xs"
        : "h-9 w-9 text-[11px]";

  if (image) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={image}
        alt={name || email || "User avatar"}
        className={`${sizeClass} shrink-0 rounded-full border border-border object-cover`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-container font-semibold text-on-primary-container`}
    >
      {initials}
    </span>
  );
}
