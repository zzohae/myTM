"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

const ACCORDION_DURATION_MS = 280;
const ACCORDION_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

interface AccordionSwapBodyProps {
  expanded: boolean;
  collapsed: ReactNode;
  expandedContent: ReactNode;
  className?: string;
}

export function AccordionSwapBody({
  expanded,
  collapsed,
  expandedContent,
  className = "",
}: AccordionSwapBodyProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const collapsedRef = useRef<HTMLDivElement>(null);
  const expandedRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const collapsedEl = collapsedRef.current;
    const expandedEl = expandedRef.current;
    if (!outer || !collapsedEl || !expandedEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      outer.style.height = "auto";
      outer.style.transition = "";
      isFirstRender.current = false;
      return;
    }

    const targetHeight = expanded
      ? expandedEl.scrollHeight
      : collapsedEl.scrollHeight;

    if (isFirstRender.current) {
      outer.style.height = `${targetHeight}px`;
      isFirstRender.current = false;
      return;
    }

    const startHeight = outer.getBoundingClientRect().height;

    outer.style.overflow = "hidden";
    outer.style.height = `${startHeight}px`;
    outer.style.transition = "none";

    void outer.offsetHeight;

    requestAnimationFrame(() => {
      outer.style.transition = `height ${ACCORDION_DURATION_MS}ms ${ACCORDION_EASING}`;
      outer.style.height = `${targetHeight}px`;
    });

    const handleDone = (event: TransitionEvent) => {
      if (event.propertyName !== "height") return;
      outer.style.height = "auto";
      outer.style.transition = "";
    };

    outer.addEventListener("transitionend", handleDone, { once: true });

    return () => {
      outer.removeEventListener("transitionend", handleDone);
    };
  }, [expanded, collapsed, expandedContent]);

  return (
    <div ref={outerRef} className={`accordion-swap-body ${className}`.trim()}>
      <div
        ref={collapsedRef}
        className={`accordion-swap-pane ${expanded ? "accordion-swap-pane--hidden" : ""}`}
        aria-hidden={expanded}
      >
        {collapsed}
      </div>
      <div
        ref={expandedRef}
        className={`accordion-swap-pane ${expanded ? "" : "accordion-swap-pane--hidden"}`}
        aria-hidden={!expanded}
      >
        {expandedContent}
      </div>
    </div>
  );
}

export function AccordionHandle({
  expanded,
  onToggle,
  labelExpanded,
  labelCollapsed,
}: {
  expanded: boolean;
  onToggle: () => void;
  labelExpanded: string;
  labelCollapsed: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      aria-label={expanded ? labelExpanded : labelCollapsed}
      className="flex w-full justify-center py-3"
    >
      <span
        className={`accordion-handle-bar h-1 w-10 rounded-full transition-transform duration-[280ms] ease-out ${
          expanded ? "scale-x-110" : "scale-x-100"
        }`}
        style={{ backgroundColor: "var(--theme-surface-handle)" }}
      />
    </button>
  );
}
