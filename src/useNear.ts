import { useEffect, useRef, useState } from "react";

// Native lazy loading can fetch several screens of images on mobile.
// Keep the layout in the HTML, then load each group just before it comes into view.
export function useNear<T extends HTMLElement>(margin = 500) {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const target = ref.current;
    if (!target || !window.IntersectionObserver) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNear(true);
    }, { rootMargin: `${margin}px 0px` });
    // Prepare the whole carousel before a swipe reveals the next card.
    observer.observe(target.closest("#project-row") ?? target);
    return () => observer.disconnect();
  }, [margin]);
  return [ref, near] as const;
}
