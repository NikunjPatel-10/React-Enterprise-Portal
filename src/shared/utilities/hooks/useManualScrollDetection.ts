import { useState, useRef, useEffect } from "react";
import { useIsTabletView } from "./useIsTabletView";

interface UseManualScrollDetectionProps {
  contentRef: React.RefObject<HTMLElement | null>;
}

interface UseManualScrollDetectionResult {
  isManuallyClicked: boolean;
  setIsManuallyClicked: (value: boolean) => void;
  setProgrammaticScroll: (value: boolean) => void;
}

export const useManualScrollDetection = ({
  contentRef,

}: UseManualScrollDetectionProps): UseManualScrollDetectionResult => {
  const [isManuallyClicked, setIsManuallyClicked] = useState(false);
  const isProgrammaticScroll = useRef(false);
  const isTabletView = useIsTabletView();

  useEffect(() => {
    const handleScroll = () => {
      if (!isProgrammaticScroll.current && isManuallyClicked) {
        setIsManuallyClicked(false);
      }
    };

    const scrollTarget = isTabletView ? window : contentRef.current;
    if (scrollTarget) {
      scrollTarget.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (scrollTarget) {
        scrollTarget.removeEventListener("scroll", handleScroll);
      }
    };
  }, [isManuallyClicked, isTabletView, contentRef]);

  const setProgrammaticScroll = (value: boolean) => {
    isProgrammaticScroll.current = value;
  };

  return {
    isManuallyClicked,
    setIsManuallyClicked,
    setProgrammaticScroll,
  };
};