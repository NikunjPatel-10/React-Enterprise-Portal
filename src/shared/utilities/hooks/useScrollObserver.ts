import { useEffect, useState } from "react";
import { useIsTabletView } from "./useIsTabletView";

interface UseScrollObserverProps {
  contentRef: React.RefObject<HTMLDivElement | null>;
  sectionSelector: string; // e.g., '.vertical-section-anchor'
  rootMargin?: string;
  threshold?: number;
}

export const useScrollObserver = ({
  contentRef,
  sectionSelector,
  rootMargin = "-100px 0px -40% 0px",
  threshold = 0.1,
}: UseScrollObserverProps) => {
  const isTabletView = useIsTabletView();
  const [visibleSection, setVisibleSection] = useState<string>("");

  useEffect(() => {
    if (isTabletView) {
      setVisibleSection("");
      return;
    }

    const observerOptions = {
      root: contentRef.current,
      rootMargin,
      threshold,
    };

    let visibleIds: Set<string> = new Set();

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const id = entry.target.id.replace("step-", "");

        if (entry.isIntersecting) {
          visibleIds.add(id);
        } else {
          visibleIds.delete(id);

        }
      });

      // if multiple are visible, pick the first in DOM order
      const allSections = Array.from(document.querySelectorAll(sectionSelector));
      for (const section of allSections) {
        const id = section.id.replace("step-", "");
        if (visibleIds.has(id)) {
          setVisibleSection(id);
          break;
        }
      }
    }, observerOptions);

    const sections = document.querySelectorAll(sectionSelector);
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [contentRef, sectionSelector, isTabletView, rootMargin, threshold]);

  return {
    visibleSection,
  };
};