import { useCallback, useEffect, useRef } from "react";

/**
 * Updates CSS custom properties (--spotlight-x, --spotlight-y) directly on a target
 * element via requestAnimationFrame, avoiding React state re-renders on mousemove.
 */
export function useSpotlight<T extends HTMLElement>() {
  const containerRef = useRef<T | null>(null);
  const rafRef = useRef<number>(0);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: React.MouseEvent<T>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    coordsRef.current.x = e.clientX - rect.left;
    coordsRef.current.y = e.clientY - rect.top;

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const target = containerRef.current;
        if (!target) return;
        target.style.setProperty("--spotlight-x", `${coordsRef.current.x}px`);
        target.style.setProperty("--spotlight-y", `${coordsRef.current.y}px`);
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return { containerRef, handleMouseMove };
}
