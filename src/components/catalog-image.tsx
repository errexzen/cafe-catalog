"use client";

import { ImageOff } from "lucide-react";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import type { Photo } from "@/lib/catalog-types";

type Props = Omit<ImageProps, "src" | "alt" | "unoptimized" | "onError"> & { photo: Photo };

export function CatalogImage({ photo, ...props }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!photo.src || photo.src === failedSrc) {
    const { alt } = photo;
    return (
      <span
        className={`catalog-image-placeholder${props.fill ? " catalog-image-fill" : ""} ${props.className ?? ""}`}
        style={props.fill ? undefined : { width: props.width, height: props.height }}
        role={alt ? "img" : undefined}
        aria-label={alt ? `${alt}؛ تصویر در دسترس نیست` : undefined}
        aria-hidden={!alt || undefined}
      >
        <ImageOff size={20} aria-hidden="true" />
      </span>
    );
  }
  return (
    <Image
      {...props}
      src={photo.src}
      alt={photo.alt}
      unoptimized={photo.direct}
      onError={() => setFailedSrc(photo.src)}
    />
  );
}
