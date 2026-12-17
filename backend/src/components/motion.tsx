"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", handler);
    return () => query.removeEventListener("change", handler);
  }, []);
  return reduced;
}

function useInView<T extends HTMLElement>(threshold = 0.18) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article" | "header" | "aside";
}) {
  const { ref, visible } = useInView<HTMLDivElement>();
  return (
    <Tag
      // @ts-expect-error -- ref type varies with the polymorphic tag
      ref={ref}
      data-visible={visible ? "true" : "false"}
      className={`reveal ${className}`}
      style={{ ["--reveal-delay" as string]: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

export function MaskLine({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, visible } = useInView<HTMLDivElement>(0.4);
  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : "false"}
      className={`mask-line overflow-hidden ${className}`}
      style={{ ["--reveal-delay" as string]: `${delay}ms` }}
    >
      <span>{children}</span>
    </div>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&$@0123456789/*<>";

export function Scramble({
  text,
  className = "",
  speed = 34,
}: {
  text: string;
  className?: string;
  speed?: number;
}) {
  const reduced = usePrefersReducedMotion();
  const [output, setOutput] = useState(reduced ? text : "");
  const { ref, visible } = useInView<HTMLSpanElement>(0.3);

  useEffect(() => {
    if (reduced) {
      setOutput(text);
      return;
    }
    if (!visible) return;
    let frame = 0;
    const total = text.length * 3 + 12;
    const timer = window.setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / total) * text.length * 1.35);
      setOutput(
        text
          .split("")
          .map((char, index) => {
            if (char === " ") return " ";
            if (index < revealed) return char;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join(""),
      );
      if (frame >= total) {
        setOutput(text);
        window.clearInterval(timer);
      }
    }, speed);
    return () => window.clearInterval(timer);
  }, [text, visible, reduced, speed]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">{output || text}</span>
    </span>
  );
}

export function CountUp({
  value,
  suffix = "",
  className = "",
  duration = 1200,
}: {
  value: number;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const reduced = usePrefersReducedMotion();
  const { ref, visible } = useInView<HTMLSpanElement>(0.5);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!visible) return;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, value, duration, reduced]);

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export function Ticker({
  items,
  className = "",
}: {
  items: ReactNode[];
  className?: string;
}) {
  const doubled = useMemo(() => [...items, ...items], [items]);
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="flex w-max animate-marquee items-center gap-10 will-change-transform">
        {doubled.map((item, index) => (
          <span key={index} className="flex shrink-0 items-center gap-3">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function KenBurns({
  src,
  alt,
  className = "",
  imageClassName = "",
}: {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
}) {
  const reduced = usePrefersReducedMotion();
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover ${reduced ? "" : "animate-kenburns"} ${imageClassName}`}
      />
    </div>
  );
}
