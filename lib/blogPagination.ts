"use client";

import { sanitizeBlogHtml } from "./sanitizeHtml";

export interface PaginatedArticlePage {
  pageNumber: number;
  htmlBlocks: string[];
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

export function paginateArticleHtml(
  rawHtml: string,
  firstPageCapacity = 700,
  standardPageCapacity = 880
): PaginatedArticlePage[] {
  const cleanHtml = sanitizeBlogHtml(rawHtml);
  if (typeof window === "undefined") {
    return [{ pageNumber: 1, htmlBlocks: [cleanHtml] }];
  }

  const doc = new DOMParser().parseFromString(cleanHtml, "text/html");
  const children = Array.from(doc.body.children);

  // Handle plain text fallback if no wrapping tags exist
  if (children.length === 0 && doc.body.textContent?.trim()) {
    return [
      {
        pageNumber: 1,
        htmlBlocks: [`<p>${doc.body.textContent.trim()}</p>`],
      },
    ];
  }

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

    // Avoid orphaned heading right at the very bottom of a page
    const isHeading =
      tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4";
    if (
      isHeading &&
      currentBlocks.length > 0 &&
      currentWeight + weight > cap - 110
    ) {
      flushPage();
    }

    // If a single giant paragraph exceeds standard capacity, split cleanly by sentences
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
          if (currentWeight + chunk.length + 40 > getCap() && currentBlocks.length > 0) {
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
        if (currentWeight + chunk.length + 40 > getCap() && currentBlocks.length > 0) {
          flushPage();
        }
        currentBlocks.push(`<p>${chunk.trim()}</p>`);
        currentWeight += chunk.length + 40;
      }
      continue;
    }

    // Never split complex blocks (images, code blocks, tables, lists); move intact to next page if needed
    if (currentBlocks.length > 0 && currentWeight + weight > getCap()) {
      flushPage();
    }

    currentBlocks.push(node.outerHTML);
    currentWeight += weight;
  }

  flushPage();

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
