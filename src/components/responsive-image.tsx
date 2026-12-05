import type { CSSProperties } from "react";

type ResponsiveImageProps = {
  base: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  pictureClassName?: string;
  pictureStyle?: CSSProperties;
  /** Include a real 3x file (`base@3x`) for the hero. */
  density?: 2 | 3;
  priority?: boolean;
};

/** Pre-built AVIF and WebP. `base` has no extension. 2x is twice the 1x pixels. */
export function ResponsiveImage({
  base,
  alt,
  width,
  height,
  className,
  pictureClassName,
  pictureStyle,
  density = 2,
  priority = false,
}: ResponsiveImageProps) {
  const avif = `${base}.avif 1x, ${base}@2x.avif 2x${density === 3 ? `, ${base}@3x.avif 3x` : ""}`;
  const webp = `${base}.webp 1x, ${base}@2x.webp 2x${density === 3 ? `, ${base}@3x.webp 3x` : ""}`;
  return (
    <picture className={pictureClassName} style={pictureStyle}>
      <source type="image/avif" srcSet={avif} />
      <source type="image/webp" srcSet={webp} />
      <img
        className={className}
        src={density === 3 ? `${base}@3x.webp` : `${base}@2x.webp`}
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
