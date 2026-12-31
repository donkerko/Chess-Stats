"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * One tooltip for every element with a data-tip attribute. It follows the mouse,
 * and on touch screens a press shows it and dragging moves across a chart.
 */
export function Tooltip() {
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname();

  useEffect(() => {
    let active: Element | null = null;
    const hide = () => {
      active?.removeAttribute("data-active");
      active = null;
      if (box.current) box.current.hidden = true;
    };
    const show = (event: PointerEvent) => {
      const tip = box.current;
      // Touch pointers stay bound to where they started, so look up what is under the finger.
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-tip]");
      if (!tip || !target) return hide();
      if (target !== active) {
        hide();
        active = target;
        target.setAttribute("data-active", "");
        tip.textContent = target.getAttribute("data-tip");
        tip.hidden = false;
      }
      const left = Math.min(Math.max(event.clientX - tip.offsetWidth / 2, 8), window.innerWidth - tip.offsetWidth - 8);
      const above = event.clientY - tip.offsetHeight - 14;
      tip.style.left = `${left}px`;
      tip.style.top = `${above < 8 ? event.clientY + 18 : above}px`;
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && !event.relatedTarget) hide();
    };
    document.addEventListener("pointermove", show);
    document.addEventListener("pointerdown", show);
    document.addEventListener("pointerout", leave);
    window.addEventListener("scroll", hide, true);
    return () => {
      hide();
      document.removeEventListener("pointermove", show);
      document.removeEventListener("pointerdown", show);
      document.removeEventListener("pointerout", leave);
      window.removeEventListener("scroll", hide, true);
    };
  }, [path]);

  return <div ref={box} className="tooltip" role="tooltip" hidden />;
}
