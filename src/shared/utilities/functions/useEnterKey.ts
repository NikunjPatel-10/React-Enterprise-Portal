import { useEffect } from "react";

export function useEnterKey(
  isActive: boolean,
  callback: () => void
) {
  useEffect(() => {
  if(!isActive) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault(); // stop form submission or default action
        callback();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isActive, callback]);
}
