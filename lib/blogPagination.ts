"use client";

import { sanitizeBlogHtml } from "./sanitizeHtml";

export interface PaginatedArticlePage {
  pageNumber: number;
  htmlBlocks: string[];
}

export interface BookPageDimensions {
  width: number;
  height: number;
}

export interface ArticleContentBox {
  contentWidth: number;
  contentHeight: number;
  isMobile: boolean;
  isSm: boolean;
}

export interface PaginationMeasureOptions {
  contentWidth: number;
  contentHeight: number;
  isMobile?: boolean;
  isSm?: boolean;
  imageDimensions?: Record<string, { width: number; height: number }>;
}

const MAX_PROSE_IMG_HEIGHT_PX = 280;
const MAX_FIGURE_IMG_HEIGHT_PX = 250;
const FALLBACK_UNLOADED_IMG_HEIGHT_PX = 220;
const HEADING_ORPHAN_MIN_TRAILING_PX = 48;
const PARAGRAPH_SPLIT_MIN_FREE_PX = 88;

/**
 * Mirrors PageFlipEngine's responsive book leaf geometry so pagination
 * measures against the exact rendered leaf dimensions.
 */
export function computeBookPageDimensions(
  vw: number,
  vh: number
): BookPageDimensions {
  if (vw < 768) {
    return {
      width: Math.max(280, Math.min(vw - 28, 430)),
      height: Math.max(460, Math.min(vh - 170, 620)),
    };
  }
  if (vw < 1100) {
    return {
      width: Math.max(330, Math.min(Math.floor((vw - 90) / 2), 430)),
      height: Math.max(500, Math.min(vh - 165, 595)),
    };
  }
  return {
    width: Math.min(485, Math.floor((vw - 140) / 2)),
    height: Math.max(540, Math.min(vh - 155, 645)),
  };
}

/**
 * Computes the inner scrollable prose box dimensions inside ArticleLeafFrame
 * (accounting for px-5/sm:px-7, py-4/sm:py-5, header, footer, and breathing margin).
 */
export function computeArticleContentBox(
  vw: number,
  vh: number
): ArticleContentBox {
  const page = computeBookPageDimensions(vw, vh);
  const isSm = vw >= 640;
  const horizontalChrome = (isSm ? 56 : 40) + 4;
  const verticalChrome = (isSm ? 40 : 32) + 74;

  return {
    contentWidth: Math.max(180, page.width - horizontalChrome),
    contentHeight: Math.max(240, page.height - verticalChrome),
    isMobile: vw < 768,
    isSm,
  };
}

function estimateNodeWeight(el: Element): number {
  const tag = el.tagName.toLowerCase();
  const textLen = (el.textContent || "").trim().length;

  if (tag === "figure" || tag === "img") {
    return 320;
  }
  if (el.querySelector("img")) {
    return 320 + Math.min(180, textLen);
  }
  if (tag === "pre") {
    const lines = ((el.textContent || "").match(/\n/g) || []).length + 1;
    return 110 + lines * 28;
  }
  if (tag === "table") {
    const rows = el.querySelectorAll("tr").length;
    return 100 + rows * 40;
  }
  if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
    return 80 + textLen;
  }
  if (tag === "hr") {
    return 40;
  }
  if (tag === "blockquote") {
    return 65 + textLen * 1.15;
  }
  if (tag === "ul" || tag === "ol") {
    const items = el.querySelectorAll("li").length;
    return 45 + items * 22 + textLen;
  }
  return 38 + textLen;
}

function splitSentences(text: string): string[] {
  const parts = text.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g);
  return parts ? parts.map((s) => s.trim()).filter(Boolean) : [text];
}

function isPlainTextParagraph(node: Element): boolean {
  if (node.tagName.toLowerCase() !== "p") return false;
  if (
    node.querySelector(
      "img, a, strong, b, em, i, u, s, code, span, sub, sup"
    )
  ) {
    return false;
  }
  const brs = node.querySelectorAll("br");
  if (brs.length === 0) return true;
  // Allow a single trailing <br> at the very end, but preserve explicit internal line breaks
  return brs.length === 1 && node.lastElementChild === brs[0] && !brs[0].nextSibling;
}

function applyImageSizesForMeasure(
  container: HTMLElement,
  contentWidth: number,
  imageDimensions?: Record<string, { width: number; height: number }>
): void {
  const imgs = container.querySelectorAll("img");
  imgs.forEach((img) => {
    const src = img.getAttribute("src") || "";
    const inFigure = Boolean(img.closest("figure"));
    const maxH = inFigure ? MAX_FIGURE_IMG_HEIGHT_PX : MAX_PROSE_IMG_HEIGHT_PX;
    const dims = imageDimensions?.[src];

    if (dims && dims.width > 0 && dims.height > 0) {
      const baseW = inFigure ? Math.max(120, contentWidth - 12) : contentWidth;
      let availW = baseW;
      const inlineW = img.style.width || "";
      if (inlineW.endsWith("%")) {
        const pct = parseFloat(inlineW);
        if (Number.isFinite(pct) && pct > 0 && pct <= 100) {
          availW = Math.max(40, Math.round((baseW * pct) / 100));
        }
      } else if (inlineW.endsWith("px")) {
        const px = parseFloat(inlineW);
        if (Number.isFinite(px) && px > 0) {
          availW = Math.min(baseW, Math.round(px));
        }
      }
      const scale = Math.min(1, availW / dims.width, maxH / dims.height);
      img.style.width = `${Math.max(1, Math.round(dims.width * scale))}px`;
      img.style.height = `${Math.max(1, Math.round(dims.height * scale))}px`;
    } else {
      img.style.width = `${Math.min(contentWidth, 260)}px`;
      img.style.height = `${Math.min(maxH, FALLBACK_UNLOADED_IMG_HEIGHT_PX)}px`;
    }
  });
}

function paginateByDomMeasurement(
  children: Element[],
  options: PaginationMeasureOptions
): PaginatedArticlePage[] {
  const {
    contentWidth,
    contentHeight,
    isMobile = false,
    isSm = !isMobile,
    imageDimensions,
  } = options;

  const measureHost = document.createElement("div");
  measureHost.setAttribute("aria-hidden", "true");
  measureHost.style.position = "fixed";
  measureHost.style.left = "-99999px";
  measureHost.style.top = "0";
  measureHost.style.width = `${contentWidth}px`;
  measureHost.style.visibility = "hidden";
  measureHost.style.pointerEvents = "none";
  measureHost.style.boxSizing = "border-box";
  measureHost.style.display = "flow-root";

  const baseClass = `chronicle-prose font-body ${
    isSm ? "text-[13px]" : "text-[12.5px]"
  } leading-relaxed text-dark-ink`;

  document.body.appendChild(measureHost);

  const pages: PaginatedArticlePage[] = [];
  let currentBlocks: string[] = [];

  const measureBlocksHeight = (blocks: string[], isFirstPage: boolean): number => {
    if (blocks.length === 0) return 0;
    measureHost.className = isFirstPage
      ? `${baseClass} first-article-leaf`
      : baseClass;
    measureHost.innerHTML = blocks.join("");
    applyImageSizesForMeasure(measureHost, contentWidth, imageDimensions);
    return Math.ceil(
      Math.max(
        measureHost.scrollHeight,
        measureHost.getBoundingClientRect().height
      )
    );
  };

  const flushPage = () => {
    if (currentBlocks.length > 0) {
      pages.push({
        pageNumber: pages.length + 1,
        htmlBlocks: currentBlocks,
      });
      currentBlocks = [];
    }
  };

  const packParagraphBySentences = (text: string) => {
    const sentences = splitSentences(text);
    let chunk = "";

    const pushChunk = (c: string) => {
      const trimmed = c.trim();
      if (trimmed) {
        currentBlocks.push(`<p>${trimmed}</p>`);
      }
    };

    for (const sentence of sentences) {
      const candidateChunk = chunk ? `${chunk} ${sentence}` : sentence;
      const candidateHtml = `<p>${candidateChunk}</p>`;
      const h = measureBlocksHeight(
        [...currentBlocks, candidateHtml],
        pages.length === 0
      );

      if (h <= contentHeight) {
        chunk = candidateChunk;
      } else if (chunk) {
        pushChunk(chunk);
        flushPage();
        // Start new page with this sentence (split by words if a single sentence overflows an empty page)
        const singleH = measureBlocksHeight(
          [`<p>${sentence}</p>`],
          pages.length === 0
        );
        if (singleH <= contentHeight) {
          chunk = sentence;
        } else {
          chunk = packByWords(sentence);
        }
      } else if (currentBlocks.length > 0) {
        // Current page has no room left even for the first sentence -> move whole remainder to next page
        flushPage();
        const freshH = measureBlocksHeight(
          [`<p>${sentence}</p>`],
          pages.length === 0
        );
        if (freshH <= contentHeight) {
          chunk = sentence;
        } else {
          chunk = packByWords(sentence);
        }
      } else {
        // Even on an empty page this single sentence overflows -> split by words
        chunk = packByWords(sentence);
      }
    }

    if (chunk) {
      pushChunk(chunk);
    }
  };

  const packByWords = (text: string): string => {
    const words = text.split(/\s+/).filter(Boolean);
    let chunk = "";
    for (const word of words) {
      const candidate = chunk ? `${chunk} ${word}` : word;
      const h = measureBlocksHeight(
        [...currentBlocks, `<p>${candidate}</p>`],
        pages.length === 0
      );
      if (h <= contentHeight) {
        chunk = candidate;
      } else {
        if (chunk) {
          currentBlocks.push(`<p>${chunk}</p>`);
          flushPage();
          chunk = word;
        } else {
          currentBlocks.push(`<p>${word}</p>`);
          flushPage();
          chunk = "";
        }
      }
    }
    return chunk;
  };

  try {
    for (let i = 0; i < children.length; i++) {
      const node = children[i];
      const tag = node.tagName.toLowerCase();
      const blockHtml = node.outerHTML;
      const isHeading =
        tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4";

      const isFirstPage = pages.length === 0;
      const currentH = measureBlocksHeight(currentBlocks, isFirstPage);
      const nextH = measureBlocksHeight(
        [...currentBlocks, blockHtml],
        isFirstPage
      );

      // Avoid orphaned headings at the very bottom of a page
      if (
        isHeading &&
        currentBlocks.length > 0 &&
        i + 1 < children.length &&
        (nextH > contentHeight ||
          contentHeight - nextH < HEADING_ORPHAN_MIN_TRAILING_PX)
      ) {
        flushPage();
      }

      const activeFirstPage = pages.length === 0;
      const activeCurrentH =
        currentBlocks.length === 0
          ? 0
          : activeFirstPage === isFirstPage
          ? currentH
          : measureBlocksHeight(currentBlocks, activeFirstPage);
      const activeNextH = measureBlocksHeight(
        [...currentBlocks, blockHtml],
        activeFirstPage
      );

      if (activeNextH <= contentHeight) {
        currentBlocks.push(blockHtml);
        continue;
      }

      // Overflowed current page: split plain-text paragraphs cleanly if meaningful space remains or it exceeds a single page
      const freeSpace = contentHeight - activeCurrentH;
      if (
        isPlainTextParagraph(node) &&
        (currentBlocks.length === 0 || freeSpace >= PARAGRAPH_SPLIT_MIN_FREE_PX)
      ) {
        const text = (node.textContent || "").trim();
        if (text) {
          packParagraphBySentences(text);
          continue;
        }
      }

      if (currentBlocks.length > 0) {
        flushPage();
      }

      // Check on the fresh page; if a plain paragraph still exceeds a whole page, split it cleanly
      const freshH = measureBlocksHeight([blockHtml], pages.length === 0);
      if (freshH > contentHeight && isPlainTextParagraph(node)) {
        const text = (node.textContent || "").trim();
        if (text) {
          packParagraphBySentences(text);
          continue;
        }
      }

      currentBlocks.push(blockHtml);
    }

    flushPage();
  } finally {
    measureHost.remove();
  }

  return pages;
}

function paginateByHeuristic(
  children: Element[],
  firstPageCapacity: number,
  standardPageCapacity: number
): PaginatedArticlePage[] {
  const pages: PaginatedArticlePage[] = [];
  let currentBlocks: string[] = [];
  let currentWeight = 0;

  const getCap = () =>
    pages.length === 0 ? firstPageCapacity : standardPageCapacity;

  const flushPage = () => {
    if (currentBlocks.length > 0) {
      pages.push({
        pageNumber: pages.length + 1,
        htmlBlocks: currentBlocks,
      });
      currentBlocks = [];
      currentWeight = 0;
    }
  };

  for (let i = 0; i < children.length; i++) {
    const node = children[i];
    const tag = node.tagName.toLowerCase();
    const weight = estimateNodeWeight(node);
    const cap = getCap();

    const isHeading =
      tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4";
    if (
      isHeading &&
      currentBlocks.length > 0 &&
      currentWeight + weight > cap - 110
    ) {
      flushPage();
    }

    if (
      tag === "p" &&
      !node.querySelector("img") &&
      weight > standardPageCapacity * 0.92
    ) {
      const text = (node.textContent || "").trim();
      const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
      let chunk = "";
      for (const s of sentences) {
        if ((chunk + s).length > 520 && chunk.trim()) {
          if (
            currentWeight + chunk.length + 40 > getCap() &&
            currentBlocks.length > 0
          ) {
            flushPage();
          }
          currentBlocks.push(`<p>${chunk.trim()}</p>`);
          currentWeight += chunk.length + 40;
          chunk = s;
        } else {
          chunk += s;
        }
      }
      if (chunk.trim()) {
        if (
          currentWeight + chunk.length + 40 > getCap() &&
          currentBlocks.length > 0
        ) {
          flushPage();
        }
        currentBlocks.push(`<p>${chunk.trim()}</p>`);
        currentWeight += chunk.length + 40;
      }
      continue;
    }

    if (currentBlocks.length > 0 && currentWeight + weight > getCap()) {
      flushPage();
    }

    currentBlocks.push(node.outerHTML);
    currentWeight += weight;
  }

  flushPage();
  return pages;
}

export function paginateArticleHtml(
  rawHtml: string,
  firstPageCapacityOrOptions: number | PaginationMeasureOptions = 700,
  standardPageCapacity = 880
): PaginatedArticlePage[] {
  const cleanHtml = sanitizeBlogHtml(rawHtml);
  if (typeof window === "undefined") {
    return [{ pageNumber: 1, htmlBlocks: [cleanHtml] }];
  }

  const doc = new DOMParser().parseFromString(cleanHtml, "text/html");
  const children = Array.from(doc.body.children);

  if (children.length === 0 && doc.body.textContent?.trim()) {
    return [
      {
        pageNumber: 1,
        htmlBlocks: [`<p>${doc.body.textContent.trim()}</p>`],
      },
    ];
  }

  const pages =
    typeof firstPageCapacityOrOptions === "object"
      ? paginateByDomMeasurement(children, firstPageCapacityOrOptions)
      : paginateByHeuristic(
          children,
          firstPageCapacityOrOptions,
          standardPageCapacity
        );

  if (pages.length === 0) {
    pages.push({ pageNumber: 1, htmlBlocks: ["<p></p>"] });
  }

  return pages;
}

export function toRomanNumeral(num: number): string {
  const map: [number, string][] = [
    [100, "c"],
    [90, "xc"],
    [50, "l"],
    [40, "xl"],
    [10, "x"],
    [9, "ix"],
    [5, "v"],
    [4, "iv"],
    [1, "i"],
  ];
  let n = Math.max(1, num);
  let out = "";
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}
