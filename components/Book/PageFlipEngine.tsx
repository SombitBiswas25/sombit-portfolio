"use client";

import React, {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  forwardRef,
} from "react";
import { PageFlip } from "page-flip";
import { computeBookPageDimensions } from "@/lib/blogPagination";

export interface PageFlipHandle {
  flipNext: () => void;
  flipPrev: () => void;
  flipToPage: (pageIndex: number) => void;
}

interface PageFlipEngineProps {
  children: React.ReactNode[];
  isMobile: boolean;
  onPageChange: (pageIndex: number) => void;
  onFlipStart?: () => void;
  initialPage?: number;
}

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, [data-no-flip="true"]';
const CORNER_HOTSPOT_PX = 48;
const SWIPE_MIN_DISTANCE_PX = 48;
const VERTICAL_SWIPE_MIN_DISTANCE_PX = 56;
const SWIPE_MAX_DURATION_MS = 800;
const WHEEL_TRIGGER_THRESHOLD_PX = 45;
const WHEEL_ACCUM_RESET_MS = 180;
const INNER_SCROLL_COOLDOWN_MS = 380;
const FLIP_COOLDOWN_MS = 820;

function findScrollableAncestor(
  target: HTMLElement | null,
  boundary: HTMLElement
): HTMLElement | null {
  let el = target;
  while (el && el !== boundary) {
    if (el.scrollHeight > el.clientHeight + 2) {
      const oy = window.getComputedStyle(el).overflowY;
      if (oy === "auto" || oy === "scroll") {
        return el;
      }
    }
    el = el.parentElement;
  }
  return null;
}

export const PageFlipEngine = forwardRef<PageFlipHandle, PageFlipEngineProps>(
  function PageFlipEngine(
    { children, isMobile, onPageChange, onFlipStart, initialPage = 0 },
    ref
  ) {
    const stageRef = useRef<HTMLDivElement>(null);
    const poolRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<PageFlip | null>(null);
    const currentPageRef = useRef<number>(initialPage);
    const onPageChangeRef = useRef(onPageChange);
    const onFlipStartRef = useRef(onFlipStart);
    const [bookDimensions, setBookDimensions] = useState({
      width: 470,
      height: 620,
    });

    onPageChangeRef.current = onPageChange;
    onFlipStartRef.current = onFlipStart;

    // Responsive page geometry calculation
    useEffect(() => {
      const computeSize = () => {
        setBookDimensions(
          computeBookPageDimensions(window.innerWidth, window.innerHeight)
        );
      };

      computeSize();
      window.addEventListener("resize", computeSize);
      return () => window.removeEventListener("resize", computeSize);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        flipNext: () => {
          if (!flipRef.current) return;
          onFlipStartRef.current?.();
          flipRef.current.flipNext("bottom");
        },
        flipPrev: () => {
          if (!flipRef.current) return;
          onFlipStartRef.current?.();
          flipRef.current.flipPrev("bottom");
        },
        flipToPage: (pageIndex: number) => {
          if (!flipRef.current) return;
          const clamped = Math.max(
            0,
            Math.min(pageIndex, children.length - 1)
          );
          onFlipStartRef.current?.();
          try {
            flipRef.current.flip(clamped, "top");
          } catch {
            flipRef.current.turnToPage(clamped);
          }
        },
      }),
      [children.length]
    );

    useEffect(() => {
      const stage = stageRef.current;
      const pool = poolRef.current;
      if (!stage || !pool) return;

      const pageElements = Array.from(pool.children) as HTMLElement[];
      if (pageElements.length === 0) return;

      // Guard interactive elements (links, buttons, inputs, scrollable areas) from triggering page drag/flip
      const stopIfInteractive = (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;
        if (target.closest(INTERACTIVE_SELECTOR)) {
          e.stopPropagation();
        }
      };

      pageElements.forEach((el) => {
        el.addEventListener("mousedown", stopIfInteractive);
        el.addEventListener("touchstart", stopIfInteractive, { passive: true });
      });

      const host = document.createElement("div");
      host.className = "w-full flex items-center justify-center";
      stage.appendChild(host);

      const pf = new PageFlip(host, {
        width: bookDimensions.width,
        height: bookDimensions.height,
        size: "fixed",
        minWidth: 270,
        maxWidth: 520,
        minHeight: 420,
        maxHeight: 680,
        maxShadowOpacity: 0.58,
        showCover: false,
        usePortrait: isMobile,
        mobileScrollSupport: true,
        swipeDistance: 75,
        clickEventForward: true,
        // Disable built-in touch handling on mobile (which breaks portrait left-to-right flips
        // when click-flipping is restricted); desktop keeps corner hover/drag only.
        useMouseEvents: !isMobile,
        flippingTime: 780,
        drawShadow: true,
        autoSize: false,
        startZIndex: 2,
        startPage: currentPageRef.current,
        showPageCorners: !isMobile,
        // Keep false so pf.flipPrev() works reliably in portrait mode; we enforce corner-only
        // mouse clicks via capture-phase guard below.
        disableFlipByClick: false,
      });

      pf.loadFromHTML(pageElements);
      flipRef.current = pf;

      // Prevent accidental clicks or touches on the left/right page body from flipping pages;
      // on desktop, only the outer 48px corners trigger mouse page-flip.
      const guardHostMouseDown = (e: MouseEvent) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest(INTERACTIVE_SELECTOR)) {
          e.stopPropagation();
          return;
        }
        const rect = host.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const inCornerX =
          x <= CORNER_HOTSPOT_PX || x >= rect.width - CORNER_HOTSPOT_PX;
        const inCornerY =
          y <= CORNER_HOTSPOT_PX || y >= rect.height - CORNER_HOTSPOT_PX;
        if (!(inCornerX && inCornerY)) {
          e.stopPropagation();
        }
      };

      const guardHostTouchStart = (e: TouchEvent) => {
        if (!isMobile) {
          // Block raw touchstart from page-flip so accidental touches don't fold/flip;
          // deliberate horizontal swipes are handled uniformly by stage handlers below.
          e.stopPropagation();
        }
      };

      host.addEventListener("mousedown", guardHostMouseDown, true);
      host.addEventListener("touchstart", guardHostTouchStart, {
        capture: true,
        passive: true,
      });

      let isFlipping = false;
      let lastFlipTime = 0;
      let lastInnerScrollTime = 0;
      let wheelAccum = 0;
      let lastWheelTime = 0;

      const canFlipDirection = (dir: "next" | "prev"): boolean => {
        const idx = pf.getCurrentPageIndex();
        const total = pf.getPageCount();
        if (dir === "prev") return idx > 0;
        return isMobile
          ? idx < total - 1
          : idx + 2 < total || (total % 2 !== 0 && idx < total - 1);
      };

      const triggerFlip = (dir: "next" | "prev") => {
        const now = Date.now();
        if (isFlipping || now - lastFlipTime < FLIP_COOLDOWN_MS) return;
        if (!canFlipDirection(dir)) return;
        lastFlipTime = now;
        onFlipStartRef.current?.();
        if (dir === "next") {
          pf.flipNext("bottom");
        } else {
          pf.flipPrev("bottom");
        }
      };

      const onStageWheel = (e: WheelEvent) => {
        if (e.ctrlKey || e.metaKey) return;
        const deltaY =
          e.deltaMode === 1
            ? e.deltaY * 32
            : e.deltaMode === 2
            ? e.deltaY * 400
            : e.deltaY;

        if (Math.abs(deltaY) < 1 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          return;
        }

        const target = e.target as HTMLElement | null;
        if (target?.closest("textarea, select, [data-no-flip='true']")) {
          return;
        }

        const dir: "next" | "prev" = deltaY > 0 ? "next" : "prev";
        const now = Date.now();
        const scrollable = findScrollableAncestor(target, stage);

        if (scrollable) {
          const canScrollDown =
            scrollable.scrollTop + scrollable.clientHeight <
            scrollable.scrollHeight - 2;
          const canScrollUp = scrollable.scrollTop > 2;

          if (
            (dir === "next" && canScrollDown) ||
            (dir === "prev" && canScrollUp)
          ) {
            lastInnerScrollTime = now;
            wheelAccum = 0;
            return;
          }

          if (now - lastInnerScrollTime < INNER_SCROLL_COOLDOWN_MS) {
            e.preventDefault();
            wheelAccum = 0;
            return;
          }
        }

        if (!canFlipDirection(dir)) {
          wheelAccum = 0;
          return;
        }

        e.preventDefault();

        if (isFlipping || now - lastFlipTime < FLIP_COOLDOWN_MS) {
          wheelAccum = 0;
          return;
        }

        if (
          now - lastWheelTime > WHEEL_ACCUM_RESET_MS ||
          (wheelAccum > 0 && deltaY < 0) ||
          (wheelAccum < 0 && deltaY > 0)
        ) {
          wheelAccum = 0;
        }
        lastWheelTime = now;
        wheelAccum += deltaY;

        if (Math.abs(wheelAccum) >= WHEEL_TRIGGER_THRESHOLD_PX) {
          wheelAccum = 0;
          triggerFlip(dir);
        }
      };

      let swipeStart: {
        x: number;
        y: number;
        time: number;
        scrollEl: HTMLElement | null;
        startScrollTop: number;
      } | null = null;

      const onStageTouchStart = (e: TouchEvent) => {
        if (e.touches.length !== 1) {
          swipeStart = null;
          return;
        }
        const target = e.target as HTMLElement | null;
        if (target?.closest("input, textarea, select, [data-no-flip='true']")) {
          swipeStart = null;
          return;
        }
        const t = e.touches[0];
        const scrollEl = findScrollableAncestor(target, stage);
        swipeStart = {
          x: t.clientX,
          y: t.clientY,
          time: Date.now(),
          scrollEl,
          startScrollTop: scrollEl ? scrollEl.scrollTop : 0,
        };
      };

      const onStageTouchCancel = () => {
        swipeStart = null;
      };

      const onStageTouchEnd = (e: TouchEvent) => {
        if (!swipeStart || e.changedTouches.length === 0) {
          swipeStart = null;
          return;
        }
        const t = e.changedTouches[0];
        const dx = t.clientX - swipeStart.x;
        const dy = t.clientY - swipeStart.y;
        const dt = Date.now() - swipeStart.time;
        const { scrollEl, startScrollTop } = swipeStart;
        swipeStart = null;

        if (dt > SWIPE_MAX_DURATION_MS) return;

        if (
          Math.abs(dx) >= SWIPE_MIN_DISTANCE_PX &&
          Math.abs(dx) > Math.abs(dy) * 1.5
        ) {
          triggerFlip(dx > 0 ? "prev" : "next");
          return;
        }

        if (
          Math.abs(dy) >= VERTICAL_SWIPE_MIN_DISTANCE_PX &&
          Math.abs(dy) > Math.abs(dx) * 1.5
        ) {
          const dir: "next" | "prev" = dy < 0 ? "next" : "prev";
          if (scrollEl) {
            const scrolledInside =
              Math.abs(scrollEl.scrollTop - startScrollTop) > 4;
            if (scrolledInside) return;

            const wasAtBottom =
              startScrollTop + scrollEl.clientHeight >=
              scrollEl.scrollHeight - 2;
            const wasAtTop = startScrollTop <= 2;

            if (
              (dir === "next" && !wasAtBottom) ||
              (dir === "prev" && !wasAtTop)
            ) {
              return;
            }
          }
          triggerFlip(dir);
        }
      };

      stage.addEventListener("wheel", onStageWheel, { passive: false });
      stage.addEventListener("touchstart", onStageTouchStart, { passive: true });
      stage.addEventListener("touchcancel", onStageTouchCancel, { passive: true });
      stage.addEventListener("touchend", onStageTouchEnd, { passive: true });

      pf.on("flip", (e: { data: unknown }) => {
        const idx = typeof e.data === "number" ? e.data : 0;
        currentPageRef.current = idx;
        onPageChangeRef.current(idx);
      });

      pf.on("changeState", (e: { data: unknown }) => {
        isFlipping = e.data === "flipping";
        if (e.data === "flipping") {
          onFlipStartRef.current?.();
        }
      });

      return () => {
        host.removeEventListener("mousedown", guardHostMouseDown, true);
        host.removeEventListener("touchstart", guardHostTouchStart, true);
        stage.removeEventListener("wheel", onStageWheel);
        stage.removeEventListener("touchstart", onStageTouchStart);
        stage.removeEventListener("touchcancel", onStageTouchCancel);
        stage.removeEventListener("touchend", onStageTouchEnd);
        pageElements.forEach((el) => {
          el.removeEventListener("mousedown", stopIfInteractive);
          el.removeEventListener("touchstart", stopIfInteractive);
          el.style.display = "";
          if (pool && el.parentNode !== pool) {
            pool.appendChild(el);
          }
        });
        try {
          pf.destroy();
        } catch {
          // ignore cleanup edge case
        }
        if (host.parentNode === stage) {
          stage.removeChild(host);
        }
        flipRef.current = null;
      };
    }, [bookDimensions.width, bookDimensions.height, isMobile]);

    return (
      <div className="relative flex items-center justify-center w-full">
        {/* Hidden React DOM pool transferred cleanly into StPageFlip */}
        <div ref={poolRef} className="hidden" aria-hidden="true">
          {children}
        </div>

        {/* StPageFlip Mount Stage */}
        <div
          ref={stageRef}
          className="relative z-10 flex items-center justify-center"
          style={{
            width: isMobile
              ? `${bookDimensions.width}px`
              : `${bookDimensions.width * 2}px`,
            height: `${bookDimensions.height}px`,
          }}
        />
      </div>
    );
  }
);
