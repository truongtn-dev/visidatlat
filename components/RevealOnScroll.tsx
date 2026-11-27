"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CSSProperties } from "react";

type RevealOnScrollProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  once?: boolean;
  threshold?: number;
};

export default function RevealOnScroll({
  children,
  className,
  style,
  once = true,
  threshold = 0.18,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(node);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -8% 0px",
      },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [once, threshold]);

  return (
    <div
      ref={ref}
      style={style}
      className={`reveal-on-scroll ${isVisible ? "is-visible" : ""}${className ? ` ${className}` : ""}`}
    >
      {children}
    </div>
  );
}
