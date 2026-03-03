import { useEffect, useState } from "react";

interface UseKeyboardFocusNavigationProps {
  currentSectionId?: string;
  onSectionChange: (sectionId: string) => void;
  contentRef: React.RefObject<HTMLDivElement | null>;
  sectionSelector: string; // e.g., '.vertical-section-anchor', '.step-panel'
  enabled?: boolean; // Allow disabling the hook
}

// Utility: check if element should trigger navigation
const isFocusableElement = (target: HTMLElement): boolean => {
  const focusableTags = ["INPUT", "SELECT", "TEXTAREA", "BUTTON", "A"];
  const focusableRoles = ["combobox", "listbox", "option", "button"];

  if (focusableTags.includes(target.tagName)) return true;

  const role = target.getAttribute("role");
  if (role && focusableRoles.includes(role)) return true;

  // Custom component classes (your SelectInput)
  if (
    target.classList.contains("select-input-container") ||
    target.classList.contains("select-option")
  ) {
    return true;
  }

  return false;
};

export const useKeyboardFocusNavigation = ({
  currentSectionId,
  onSectionChange,
  contentRef,
  sectionSelector,
  enabled = true,
}: UseKeyboardFocusNavigationProps) => {
  const [isKeyboardFocus, setIsKeyboardFocus] = useState(false);

  // Detect Tab key press for keyboard navigation
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        setIsKeyboardFocus(true);
        // Reset focus state after a short delay
        setTimeout(() => setIsKeyboardFocus(false), 100);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);

  // Dynamic focus listener to navigate sections on Tab focus
  useEffect(() => {
    if (!enabled || !isKeyboardFocus) return;

    const handleFocusIn = (e: FocusEvent) => {
      if (!isKeyboardFocus) return; // Only trigger for keyboard (Tab) focus

      const target = e.target as HTMLElement;
      if (!target) return;

      if (isFocusableElement(target)) {
        // Find the closest section anchor
        const sectionAnchor = target.closest(sectionSelector);
        if (sectionAnchor) {
          const id = (sectionAnchor as HTMLElement).id;

          // Extract section ID (assuming consistent naming pattern like "step-{id}" or "section-{id}")
          const sectionId = id.replace("step-", "").replace("section-", "");

          // Only navigate if we're not already on this section
          if (sectionId && sectionId !== currentSectionId) {
            console.log("Keyboard navigating to section:", sectionId);
            onSectionChange(sectionId);
          }
        }
      }
    };

    const content = contentRef.current;
    if (content) {
      content.addEventListener("focusin", handleFocusIn);
      // Clean up the listener when focus state changes or component unmounts
      return () => {
        content.removeEventListener("focusin", handleFocusIn);
      };
    }
  }, [
    currentSectionId,
    isKeyboardFocus,
    onSectionChange,
    contentRef,
    sectionSelector,
    enabled,
  ]);
};
