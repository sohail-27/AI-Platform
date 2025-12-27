"use client";

import { useEffect } from "react";

export default function PortalOffset() {
  useEffect(() => {
    const HEADER_OFFSET_REM = 12; // pt-48 = 12rem
    const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const offsetPx = HEADER_OFFSET_REM * rootFontSize;

    function isSiteHeader(node) {
      try {
        return node.id === "site-header" || node.closest && node.closest("#site-header");
      } catch (e) {
        return false;
      }
    }

    function adjustPortals() {
      const children = Array.from(document.body.children);
      children.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        const cs = getComputedStyle(node);
        if (cs.position === "fixed") {
          if (isSiteHeader(node)) return; // don't touch the header itself

          // if it's already placed far from top, skip
          const currentTop = parseFloat(node.style.top || cs.top || 0);
          if (currentTop > offsetPx / 2) return;

          node.style.top = `${offsetPx}px`;
          // Ensure transforms that center vertically don't negate the top
          // If node uses translateY(-50%), push it down by translating less
          const transform = node.style.transform || cs.transform || "";
          if (/translateY\(-?50%\)/.test(transform)) {
            // replace translateY(-50%) with translateY(calc(-50% + <offset>px))
            node.style.transform = transform.replace(/translateY\(-?50%\)/, `translateY(calc(-50% + ${offsetPx}px))`);
          }
        }
      });
    }

    const observer = new MutationObserver(() => {
      // small debounce
      setTimeout(adjustPortals, 50);
    });

    adjustPortals();
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });

    return () => observer.disconnect();
  }, []);

  return null;
}
