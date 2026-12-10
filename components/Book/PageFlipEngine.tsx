"use client";

import React, {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  forwardRef,
} from "react";
import { PageFlip } from "page-flip";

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
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        if (vw < 768) {
          const w = Math.max(280, Math.min(vw - 28, 430));
          const h = Math.max(460, Math.min(vh - 170, 620));
          setBookDimensions({ width: w, height: h });
        } else if (vw < 1100) {
          const w = Math.max(330, Math.min(Math.floor((vw - 90) / 2), 430));
          const h = Math.max(500, Math.min(vh - 165, 595));
          setBookDimensions({ width: w, height: h });
        } else {
          const w = Math.min(485, Math.floor((vw - 140) / 2));
          const h = Math.max(540, Math.min(vh - 155, 645));
          setBookDimensions({ width: w, height: h });
        }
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
        swipeDistance: 28,
        clickEventForward: true,
        useMouseEvents: true,
        flippingTime: 780,
        drawShadow: true,
        autoSize: false,
        startZIndex: 2,
        startPage: currentPageRef.current,
        showPageCorners: true,
        disableFlipByClick: false,
      });

      pf.loadFromHTML(pageElements);
      flipRef.current = pf;

      pf.on("flip", (e: { data: unknown }) => {
        const idx = typeof e.data === "number" ? e.data : 0;
        currentPageRef.current = idx;
        onPageChangeRef.current(idx);
      });

      pf.on("changeState", (e: { data: unknown }) => {
        if (e.data === "flipping") {
          onFlipStartRef.current?.();
        }
      });

      return () => {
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
