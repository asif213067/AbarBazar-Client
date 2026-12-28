"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

const DEFAULT_FALLBACK_SRC = "/images/homepage-banner.png";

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

function isUsableSrc(src: ImageProps["src"]): boolean {
  if (typeof src !== "string") return Boolean(src);
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") || trimmed.startsWith("blob:")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export interface MarketplaceImageProps extends ImageProps {
  fallbackSrc?: string;
}

export function MarketplaceImage({
  src,
  fallbackSrc = DEFAULT_FALLBACK_SRC,
  unoptimized,
  onError,
  alt,
  ...props
}: MarketplaceImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);

  const usable = isUsableSrc(src);
  const useFallback = !usable || failedSrc === src;
  const resolvedSrc = useFallback ? fallbackSrc : src;

  return (
    <Image
      {...props}
      src={resolvedSrc}
      alt={alt}
      unoptimized={unoptimized ?? isImgBBUrl(resolvedSrc)}
      onError={(event) => {
        if (!useFallback && resolvedSrc !== fallbackSrc) {
          setFailedSrc(src);
        }
        onError?.(event);
      }}
    />
  );
}
