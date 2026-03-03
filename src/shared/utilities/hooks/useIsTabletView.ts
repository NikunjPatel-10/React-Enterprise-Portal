import { useState, useEffect } from "react";

export function useIsTabletView() {
  // initialize immediately
  const [isTabletView, setIsTabletView] = useState(() => window.innerWidth <= 1024);

  useEffect(() => {
    const handleResize = () => {
      const currentlyTablet = window.innerWidth <= 1024;
      // only update if the value actually changes
      setIsTabletView((prev) => (prev !== currentlyTablet ? currentlyTablet : prev));
    };

    window.addEventListener("resize", handleResize);

    // run once on mount
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return isTabletView;
}
