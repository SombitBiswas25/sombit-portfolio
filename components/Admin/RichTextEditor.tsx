"use client";

import React, { useEffect, useRef, useState } from "react";
import { uploadImageFile } from "@/lib/uploadImage";
import {
  useEditor,
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  NodeViewProps,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  FileCode2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link2,
  ImagePlus,
  Minus,
  Table as TableIcon,
  Undo2,
  Redo2,
  Upload,
  Trash2,
  X,
} from "lucide-react";
import { BlogMediaItem } from "@/types/blog";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  csrfToken: string;
  blogId?: number;
}

const IMAGE_WIDTH_PRESETS = [25, 50, 75, 100] as const;

function parseWidthPctFromStyle(style?: string | null): number {
  if (!style) return 100;
  const match = style.match(/width\s*:\s*(\d+(?:\.\d+)?)%/i);
  if (!match) return 100;
  const val = Math.round(Number(match[1]));
  if (!Number.isFinite(val)) return 100;
  return Math.max(15, Math.min(100, val));
}

function buildWidthStyle(pct: number): string | null {
  const clamped = Math.max(15, Math.min(100, Math.round(pct)));
  return clamped >= 100 ? null : `width: ${clamped}%`;
}

function ResizableImageNodeView({
  node,
  selected,
  updateAttributes,
  deleteNode,
}: NodeViewProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [draggingPct, setDraggingPct] = useState<number | null>(null);

  const src = String(node.attrs.src || "");
  const alt = String(node.attrs.alt || "");
  const savedPct = parseWidthPctFromStyle(node.attrs.style);
  const activePct = draggingPct ?? savedPct;

  const setWidthPct = (pct: number) => {
    updateAttributes({ style: buildWidthStyle(pct) });
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const wrapper = wrapperRef.current;
    const proseRoot = wrapper?.closest(".ProseMirror") as HTMLElement | null;
    const containerWidth = proseRoot
      ? Math.max(200, proseRoot.clientWidth - 32)
      : 600;
    const startX = e.clientX;
    const startPx = (activePct / 100) * containerWidth;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startX;
      const nextPx = Math.max(containerWidth * 0.15, startPx + dx);
      const nextPct = Math.max(
        15,
        Math.min(100, Math.round((nextPx / containerWidth) * 100))
      );
      setDraggingPct(nextPct);
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      const dx = upEvent.clientX - startX;
      const finalPx = Math.max(containerWidth * 0.15, startPx + dx);
      const finalPct = Math.max(
        15,
        Math.min(100, Math.round((finalPx / containerWidth) * 100))
      );
      setDraggingPct(null);
      setWidthPct(finalPct);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  return (
    <NodeViewWrapper
      ref={wrapperRef}
      className="my-2 flex flex-col items-center select-none"
    >
      <div
        className={`relative group inline-block transition-shadow rounded-sm ${
          selected
            ? "ring-2 ring-antique-leather ring-offset-2 ring-offset-vintage-cream"
            : "hover:ring-1 hover:ring-faded-sepia/60"
        }`}
        style={{ width: `${activePct}%`, maxWidth: "100%" }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="w-full h-auto max-h-[340px] object-contain rounded-sm block mx-auto"
        />

        {/* Drag-to-resize corner handle */}
        <button
          type="button"
          contentEditable={false}
          onMouseDown={handleResizeStart}
          title="Drag to resize image"
          aria-label="Drag to resize image"
          className={`absolute bottom-1.5 right-1.5 w-4 h-4 rounded-sm border border-vintage-cream bg-antique-leather text-vintage-cream shadow cursor-nwse-resize flex items-center justify-center transition-opacity ${
            selected ? "opacity-100" : "opacity-0 group-hover:opacity-90"
          }`}
        >
          <span className="w-2 h-2 border-r-2 border-b-2 border-antique-gold block" />
        </button>

        {/* Quick hover/selected delete pill in top-right */}
        <button
          type="button"
          contentEditable={false}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            deleteNode();
          }}
          title="Delete image from article"
          aria-label="Delete image from article"
          className={`absolute top-1.5 right-1.5 p-1 rounded-sm bg-[#7C3427]/90 text-vintage-cream hover:bg-[#5f2319] shadow transition-opacity ${
            selected ? "opacity-100" : "opacity-0 group-hover:opacity-95"
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {selected && (
        <div
          contentEditable={false}
          className="mt-2 inline-flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-antique-leather/60 bg-old-paper/85 shadow-sm text-[11px] font-ui text-dark-ink"
        >
          <span className="font-chapter text-[9.5px] tracking-[0.12em] text-muted-brown uppercase mr-0.5">
            Size
          </span>
          {IMAGE_WIDTH_PRESETS.map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setWidthPct(pct)}
              className={`px-1.5 py-0.5 rounded-sm border text-[10.5px] transition-colors ${
                activePct === pct
                  ? "bg-antique-leather text-vintage-cream border-antique-leather"
                  : "bg-vintage-cream/85 text-dark-ink border-faded-sepia/50 hover:bg-vintage-cream"
              }`}
            >
              {pct}%
            </button>
          ))}

          <input
            type="range"
            min={15}
            max={100}
            step={5}
            value={activePct}
            aria-label="Adjust image width percentage"
            onChange={(e) => setWidthPct(Number(e.target.value))}
            className="w-20 accent-antique-leather cursor-pointer"
          />
          <span className="w-8 text-center font-semibold">{activePct}%</span>

          <span className="h-4 w-[1px] bg-faded-sepia/45 mx-0.5" />

          <button
            type="button"
            onClick={() => deleteNode()}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border border-[#7C3427]/60 bg-[#7C3427] text-vintage-cream hover:bg-[#5f2319] text-[10.5px]"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete</span>
          </button>
        </div>
      )}
    </NodeViewWrapper>
  );
}

const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: {
        default: null,
        parseHTML: (element) => element.getAttribute("style"),
        renderHTML: (attributes) => {
          if (!attributes.style) return {};
          return { style: attributes.style };
        },
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageNodeView);
  },
});

export function RichTextEditor({
  value,
  onChange,
  csrfToken,
  blogId,
}: RichTextEditorProps) {
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");

  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imgUploading, setImgUploading] = useState(false);
  const [deletingMediaId, setDeletingMediaId] = useState<number | null>(null);
  const [imgError, setImgError] = useState("");
  const [pendingImgUrl, setPendingImgUrl] = useState("");
  const [pendingImgAlt, setPendingImgAlt] = useState("");
  const [pendingImgCaption, setPendingImgCaption] = useState("");
  const [pendingImgWidthPct, setPendingImgWidthPct] = useState<number>(100);
  const [mediaLibrary, setMediaLibrary] = useState<BlogMediaItem[]>([]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      ResizableImage.configure({
        HTMLAttributes: {
          class: "blog-inline-image",
        },
      }),
      Table.configure({
        resizable: false,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder:
          "Inscribe your chronicle here... Use headings, paragraphs, code blocks, quotes, tables, and uploaded images.",
      }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "chronicle-prose min-h-[360px] max-h-[620px] overflow-y-auto px-4 py-3 focus:outline-none text-dark-ink font-body text-sm leading-relaxed",
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  // Sync external loaded content (e.g. Edit page async fetch)
  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (value && value !== current && current === "<p></p>") {
      editor.commands.setContent(value, false);
    }
  }, [editor, value]);

  const fetchMediaLibrary = async () => {
    try {
      const res = await fetch("/api/blog_media.php?action=list", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.ok && Array.isArray(data.media)) {
        setMediaLibrary(data.media.slice(0, 18));
      }
    } catch {
      // ignore optional media history fetch errors
    }
  };

  const openImageModal = async () => {
    setPendingImgUrl("");
    setPendingImgAlt("");
    setPendingImgCaption("");
    setPendingImgWidthPct(100);
    setImgError("");
    setImageModalOpen(true);
    await fetchMediaLibrary();
  };

  const handleUploadInlineImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImgError("");
    setImgUploading(true);
    try {
      const data = await uploadImageFile(
        file,
        {
          csrfToken,
          altText: pendingImgAlt,
          caption: pendingImgCaption,
          blogId,
        },
        "Upload failed."
      );
      setPendingImgUrl(data.url);
      await fetchMediaLibrary();
    } catch (err) {
      setImgError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setImgUploading(false);
    }
  };

  const handleDeleteMediaItem = async (item: BlogMediaItem) => {
    setImgError("");
    setDeletingMediaId(item.id);
    try {
      const res = await fetch("/api/blog_media.php?action=delete", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({ id: item.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to delete image.");
      }
      setMediaLibrary((prev) => prev.filter((m) => m.id !== item.id));
      if (pendingImgUrl === item.url) {
        setPendingImgUrl("");
      }
    } catch (err) {
      setImgError(
        err instanceof Error ? err.message : "Unable to delete image."
      );
    } finally {
      setDeletingMediaId(null);
    }
  };

  const insertSelectedImage = () => {
    if (!editor || !pendingImgUrl) return;
    const alt = pendingImgAlt.trim() || "Chronicle illustration";
    const styleStr = buildWidthStyle(pendingImgWidthPct);

    const imageAttrs = {
      src: pendingImgUrl,
      alt,
      ...(styleStr ? { style: styleStr } : {}),
    } as Parameters<typeof editor.commands.setImage>[0];

    const chain = editor.chain().focus().setImage(imageAttrs);

    if (pendingImgCaption.trim()) {
      const safeCap = pendingImgCaption
        .trim()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      chain
        .insertContent(`<p style="text-align: center"><em>${safeCap}</em></p>`)
        .run();
    } else {
      chain.run();
    }
    setImageModalOpen(false);
  };

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (trimmed === "" || trimmed === "https://") {
      editor.chain().focus().unsetLink().run();
    } else if (
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("/") ||
      trimmed.startsWith("mailto:")
    ) {
      editor.chain().focus().setLink({ href: trimmed }).run();
    }
    setLinkModalOpen(false);
  };

  if (!editor) {
    return (
      <div className="p-4 border border-faded-sepia/50 rounded-sm bg-vintage-cream/50 text-xs font-ui text-muted-brown">
        Preparing manuscript quill editor...
      </div>
    );
  }

  const imageSelected = editor.isActive("image");
  const selectedImgPct = imageSelected
    ? parseWidthPctFromStyle(editor.getAttributes("image").style)
    : 100;

  return (
    <div className="border border-faded-sepia/70 rounded-sm bg-vintage-cream/85 overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-faded-sepia/45 bg-old-paper/55">
        <ToolBtn
          label="Undo"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
        >
          <Undo2 className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Redo"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
        >
          <Redo2 className="w-3.5 h-3.5" />
        </ToolBtn>

        <Sep />

        <ToolBtn
          label="Heading 1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          <Heading1 className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="w-3.5 h-3.5" />
        </ToolBtn>

        <Sep />

        <ToolBtn
          label="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Underline"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Inline Code"
          active={editor.isActive("code")}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code className="w-3.5 h-3.5" />
        </ToolBtn>

        <Sep />

        <ToolBtn
          label="Align Left"
          active={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Align Center"
          active={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Align Right"
          active={editor.isActive({ textAlign: "right" })}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          <AlignRight className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Justify"
          active={editor.isActive({ textAlign: "justify" })}
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        >
          <AlignJustify className="w-3.5 h-3.5" />
        </ToolBtn>

        <Sep />

        <ToolBtn
          label="Bullet List"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Numbered List"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Blockquote"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Code Block"
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <FileCode2 className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn
          label="Horizontal Divider"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <Minus className="w-3.5 h-3.5" />
        </ToolBtn>

        <Sep />

        <ToolBtn
          label="Insert Link"
          active={editor.isActive("link")}
          onClick={() => {
            const prev = editor.getAttributes("link").href || "https://";
            setLinkUrl(prev);
            setLinkModalOpen(true);
          }}
        >
          <Link2 className="w-3.5 h-3.5" />
        </ToolBtn>

        <button
          type="button"
          onClick={openImageModal}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream hover:bg-deep-leather text-[11px] font-ui"
        >
          <ImagePlus className="w-3.5 h-3.5 text-antique-gold" />
          <span>Insert Image</span>
        </button>

        <ToolBtn
          label="Insert Table (3x3)"
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
        >
          <TableIcon className="w-3.5 h-3.5" />
        </ToolBtn>

        {editor.isActive("table") && (
          <div className="inline-flex items-center gap-1 ml-1 text-[10px] font-ui">
            <button
              type="button"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              className="px-1.5 py-0.5 border border-faded-sepia/60 rounded bg-vintage-cream"
            >
              +Row
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              className="px-1.5 py-0.5 border border-faded-sepia/60 rounded bg-vintage-cream"
            >
              +Col
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().deleteTable().run()}
              className="px-1.5 py-0.5 border border-[#7C3427]/60 text-[#7C3427] rounded bg-vintage-cream"
            >
              Del Table
            </button>
          </div>
        )}
      </div>

      {/* Selected Image Toolbar Strip */}
      {imageSelected && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b border-faded-sepia/45 bg-antique-gold/20 text-[11px] font-ui text-dark-ink">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-chapter text-[9.5px] tracking-[0.14em] uppercase text-antique-leather">
              Selected Image Size:
            </span>
            {IMAGE_WIDTH_PRESETS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() =>
                  editor
                    .chain()
                    .focus()
                    .updateAttributes("image", { style: buildWidthStyle(pct) })
                    .run()
                }
                className={`px-2 py-0.5 rounded-sm border transition-colors ${
                  selectedImgPct === pct
                    ? "bg-antique-leather text-vintage-cream border-antique-leather"
                    : "bg-vintage-cream/85 text-dark-ink border-faded-sepia/55 hover:bg-vintage-cream"
                }`}
              >
                {pct}%
              </button>
            ))}
            <input
              type="range"
              min={15}
              max={100}
              step={5}
              value={selectedImgPct}
              aria-label="Selected image width slider"
              onChange={(e) =>
                editor
                  .chain()
                  .focus()
                  .updateAttributes("image", {
                    style: buildWidthStyle(Number(e.target.value)),
                  })
                  .run()
              }
              className="w-24 accent-antique-leather cursor-pointer"
            />
            <span className="font-semibold w-9">{selectedImgPct}%</span>
          </div>

          <button
            type="button"
            onClick={() => editor.chain().focus().deleteSelection().run()}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm border border-[#7C3427]/60 bg-[#7C3427] text-vintage-cream hover:bg-[#5f2319] text-[11px]"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete Image</span>
          </button>
        </div>
      )}

      {/* Editor Canvas */}
      <EditorContent editor={editor} />

      {/* Link Modal */}
      {linkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={applyLink}
            className="w-full max-w-sm parchment-page-surface border-2 border-antique-leather rounded-md p-5 space-y-3 text-dark-ink"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-chapter text-xs tracking-[0.16em]">
                INSERT LINK
              </h3>
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream text-xs font-ui"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().unsetLink().run();
                  setLinkModalOpen(false);
                }}
                className="px-3 py-1 rounded-sm border border-faded-sepia/60 text-xs font-ui"
              >
                Remove Link
              </button>
              <button
                type="submit"
                className="px-3 py-1 rounded-sm bg-antique-leather text-vintage-cream text-xs font-chapter tracking-wider"
              >
                Apply
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Image Upload & Insert Modal */}
      {imageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg parchment-page-surface border-2 border-antique-leather rounded-md p-5 space-y-4 text-dark-ink max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-faded-sepia/35 pb-2">
              <h3 className="font-chapter text-sm tracking-[0.16em]">
                UPLOAD &amp; INSERT BLOG IMAGE
              </h3>
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed border-faded-sepia/60 rounded-sm bg-vintage-cream/65 cursor-pointer hover:bg-old-paper/45 transition-colors">
                <Upload className="w-5 h-5 text-antique-leather" />
                <span className="font-chapter text-xs tracking-[0.14em]">
                  {imgUploading
                    ? "UPLOADING IMAGE..."
                    : "SELECT IMAGE FROM COMPUTER (PNG, JPG, WEBP)"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={imgUploading}
                  onChange={handleUploadInlineImage}
                  className="hidden"
                />
              </label>

              {imgError && (
                <p className="text-xs text-[#7C3427] font-ui bg-[#7C3427]/10 border border-[#7C3427]/35 rounded-sm px-2.5 py-1.5">
                  {imgError}
                </p>
              )}

              {pendingImgUrl && (
                <div className="p-2.5 border border-faded-sepia/50 bg-vintage-cream/75 rounded-sm space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-chapter tracking-[0.12em] text-muted-brown uppercase">
                    <span>Preview ({pendingImgWidthPct}% width)</span>
                    <button
                      type="button"
                      onClick={() => setPendingImgUrl("")}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border border-[#7C3427]/50 text-[#7C3427] hover:bg-[#7C3427]/10 font-ui normal-case"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                  <div className="flex justify-center">
                    <img
                      src={pendingImgUrl}
                      alt={pendingImgAlt || "Preview"}
                      style={{ width: `${pendingImgWidthPct}%` }}
                      className="max-h-44 object-contain rounded-sm"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Alt Text
                  </label>
                  <input
                    type="text"
                    value={pendingImgAlt}
                    onChange={(e) => setPendingImgAlt(e.target.value)}
                    placeholder="Describe the image"
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream text-xs font-ui"
                  />
                </div>
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Image Size ({pendingImgWidthPct}%)
                  </label>
                  <div className="space-y-1.5">
                    <div className="flex gap-1">
                      {IMAGE_WIDTH_PRESETS.map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setPendingImgWidthPct(pct)}
                          className={`flex-1 py-1 rounded-sm border text-[11px] font-ui ${
                            pendingImgWidthPct === pct
                              ? "bg-antique-leather text-vintage-cream border-antique-leather"
                              : "bg-vintage-cream border-faded-sepia/55 text-dark-ink"
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      step={5}
                      value={pendingImgWidthPct}
                      onChange={(e) =>
                        setPendingImgWidthPct(Number(e.target.value))
                      }
                      className="w-full accent-antique-leather cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                  Caption (Optional)
                </label>
                <input
                  type="text"
                  value={pendingImgCaption}
                  onChange={(e) => setPendingImgCaption(e.target.value)}
                  placeholder="Fig. I — Optional caption below image"
                  className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream text-xs font-ui"
                />
              </div>

              {mediaLibrary.length > 0 && (
                <div>
                  <p className="font-chapter text-[10px] tracking-[0.14em] uppercase mb-1.5 text-muted-brown">
                    Or Pick / Delete From Media Library
                  </p>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-32 overflow-y-auto p-1">
                    {mediaLibrary.map((m) => (
                      <div
                        key={m.id}
                        className={`relative group border rounded-sm overflow-hidden h-14 ${
                          pendingImgUrl === m.url
                            ? "border-2 border-antique-leather"
                            : "border-faded-sepia/45"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setPendingImgUrl(m.url);
                            if (!pendingImgAlt && m.altText) {
                              setPendingImgAlt(m.altText);
                            }
                          }}
                          className="w-full h-full block"
                          title={m.originalFilename}
                        >
                          <img
                            src={m.thumbnailUrl || m.url}
                            alt={m.altText || m.originalFilename}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <button
                          type="button"
                          disabled={deletingMediaId === m.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleDeleteMediaItem(m);
                          }}
                          title="Delete image from Media Library"
                          aria-label={`Delete ${m.originalFilename}`}
                          className="absolute top-0.5 right-0.5 p-0.5 rounded-sm bg-[#7C3427]/90 text-vintage-cream hover:bg-[#5f2319] opacity-85 group-hover:opacity-100 disabled:opacity-40"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-faded-sepia/35">
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="px-3 py-1.5 rounded-sm border border-faded-sepia/60 text-xs font-ui"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!pendingImgUrl}
                onClick={insertSelectedImage}
                className="px-4 py-1.5 rounded-sm bg-antique-leather text-vintage-cream text-xs font-chapter tracking-wider disabled:opacity-50"
              >
                Insert Into Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ToolBtn({
  children,
  onClick,
  active = false,
  disabled = false,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`p-1.5 rounded-sm border transition-colors disabled:opacity-40 ${
        active
          ? "bg-antique-leather text-vintage-cream border-antique-leather"
          : "bg-vintage-cream/75 text-dark-ink border-faded-sepia/40 hover:bg-old-paper/70"
      }`}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="h-5 w-[1px] bg-faded-sepia/40 mx-0.5" aria-hidden="true" />;
}
