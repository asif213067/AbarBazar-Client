import Image, { type ImageProps } from "next/image";

function isImgBBUrl(src: ImageProps["src"]): boolean {
  if (typeof src !== "string") return false;
  try {
    const { hostname } = new URL(src);
    const normalized = hostname.toLowerCase();
    return normalized === "ibb.co" || normalized.endsWith(".ibb.co");
  } catch {
    return false;
  }
}

export function MarketplaceImage({
  unoptimized,
  alt,
  ...props
}: ImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      unoptimized={unoptimized ?? isImgBBUrl(props.src)}
    />
  );
}
