import { useEffect } from "react";

let scrollLockCount = 0;

export function lockScroll() {
  scrollLockCount++;

  if (scrollLockCount > 0 ) {
    document.body.style.overflow = "hidden";
  }
}


export function unlockScroll() {
    if (scrollLockCount > 0) {
        scrollLockCount--;

        if (scrollLockCount === 0) {
            document.body.style.overflow = "";
    }
  }
}

