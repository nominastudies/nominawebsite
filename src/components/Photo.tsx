"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./Mark";

type PhotoProps = {
  src: string;
  alt: string;
  className?: string;
  position?: string;
  /** Load immediately (use for the first photo on a page). */
  priority?: boolean;
};

/**
 * A cropped photo that fills its container. If the image can't be loaded,
 * a navy panel with the Nomina ornament is shown in its place.
 */
export function Photo({ src, alt, className, position, priority = false }: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // An image can fail before React hydrates and misses the error event; check once on mount.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <div className={`photo${className ? ` ${className}` : ""}`}>
      {failed ? (
        <div className="photo__fallback" role="img" aria-label={alt}>
          <Mark className="photo__fallback-mark" />
        </div>
      ) : (
        // A plain <img> keeps the setup simple: no next/image domain config needed.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          referrerPolicy="no-referrer"
          style={position ? { objectPosition: position } : undefined}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
