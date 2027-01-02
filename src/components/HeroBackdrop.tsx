"use client";

import { useEffect, useRef } from "react";

interface HeroBackdropProps {
  src: string;
  alt: string;
}

export function HeroBackdrop({ src, alt }: HeroBackdropProps) {
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      // Subtle GPU parallax strictly bounded within hero (0 -> 56px)
      const shift = Math.min(56, Math.max(0, y * 0.14));
      img.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.06)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      className="hero-media-enter absolute inset-0 h-full w-full object-cover object-center will-change-transform"
    />
  );
}
