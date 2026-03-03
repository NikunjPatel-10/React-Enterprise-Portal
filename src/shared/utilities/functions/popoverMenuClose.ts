export const handlePopoverMenuClose = () => {
     // close popovers when clicking the flow background
    const event = new CustomEvent("close-popover");
    document.dispatchEvent(event);
  }
