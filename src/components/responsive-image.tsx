import type { CSSProperties } from "react";

type ResponsiveImageProps = {
  base: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  pictureClassName?: string;
  pictureStyle?: CSSProperties;
  priority?: boolean;
};

/** Pre-built AVIF and WebP, 1x and 2x. `base` has no extension. */
export function ResponsiveImage({
  base,
  alt,
  width,
  height,
  className,
  pictureClassName,
  pictureStyle,
  priority = false,
}: ResponsiveImageProps) {
  return (
    <picture className={pictureClassName} style={pictureStyle}>
      <source type="image/avif" srcSet={`${base}.avif 1x, ${base}@2x.avif 2x`} />
      <source type="image/webp" srcSet={`${base}.webp 1x, ${base}@2x.webp 2x`} />
      <img
        className={className}
        src={`${base}@2x.webp`}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        loading="eager"
        fetchPriority={priority ? "high" : "low"}
      />
    </picture>
  );
}
