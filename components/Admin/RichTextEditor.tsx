"use client";

import React, { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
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
  X,
} from "lucide-react";
import { BlogMediaItem } from "@/types/blog";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  csrfToken: string;
  blogId?: number;
}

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
  const [imgError, setImgError] = useState("");
  const [pendingImgUrl, setPendingImgUrl] = useState("");
  const [pendingImgAlt, setPendingImgAlt] = useState("");
  const [pendingImgCaption, setPendingImgCaption] = useState("");
  const [pendingImgWidth, setPendingImgWidth] = useState<"100%" | "75%" | "50%">("100%");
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
      Image.configure({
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

  const openImageModal = async () => {
    setPendingImgUrl("");
    setPendingImgAlt("");
    setPendingImgCaption("");
    setPendingImgWidth("100%");
    setImgError("");
    setImageModalOpen(true);

    try {
      const res = await fetch("/api/blog_media.php?action=list", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.ok && Array.isArray(data.media)) {
        setMediaLibrary(data.media.slice(0, 12));
      }
    } catch {
      // ignore optional media history fetch errors
    }
  };

  const handleUploadInlineImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type)) {
      setImgError("Only PNG, JPG, and WebP images are permitted.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImgError("Image must be 5 MB or smaller.");
      return;
    }

    setImgError("");
    setImgUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (pendingImgAlt) fd.append("altText", pendingImgAlt);
      if (pendingImgCaption) fd.append("caption", pendingImgCaption);
      if (blogId) fd.append("blogId", String(blogId));

      const res = await fetch("/api/upload.php", {
        method: "POST",
        credentials: "same-origin",
        headers: { "X-CSRF-Token": csrfToken },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.url) {
        throw new Error(data.error || "Upload failed.");
      }
      setPendingImgUrl(data.url);
    } catch (err) {
      setImgError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setImgUploading(false);
    }
  };

  const insertSelectedImage = () => {
    if (!editor || !pendingImgUrl) return;
    const alt = pendingImgAlt.trim() || "Chronicle illustration";
    const styleStr = `width: ${pendingImgWidth}`;

    if (pendingImgCaption.trim()) {
      const safeCap = pendingImgCaption
        .trim()
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      const safeAlt = alt.replace(/"/g, "&quot;");
      editor
        .chain()
        .focus()
        .insertContent(
          `<figure class="blog-figure"><img src="${pendingImgUrl}" alt="${safeAlt}" style="${styleStr}" /><figcaption>${safeCap}</figcaption></figure><p></p>`
        )
        .run();
    } else {
      editor
        .chain()
        .focus()
        .setImage({
          src: pendingImgUrl,
          alt,
        })
        .run();
      if (pendingImgWidth !== "100%") {
        editor.chain().focus().updateAttributes("image", { style: styleStr }).run();
      }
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
                    : "SELECT IMAGE FROM COMPUTER (PNG, JPG, WEBP · MAX 5 MB)"}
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
                <p className="text-xs text-[#7C3427] font-ui">{imgError}</p>
              )}

              {pendingImgUrl && (
                <div className="p-2 border border-faded-sepia/50 bg-vintage-cream/75 rounded-sm space-y-2">
                  <img
                    src={pendingImgUrl}
                    alt={pendingImgAlt || "Preview"}
                    className="max-h-44 mx-auto object-contain rounded-sm"
                  />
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
                    Width
                  </label>
                  <select
                    value={pendingImgWidth}
                    onChange={(e) =>
                      setPendingImgWidth(
                        e.target.value as "100%" | "75%" | "50%"
                      )
                    }
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream text-xs font-ui"
                  >
                    <option value="100%">Full Width (100%)</option>
                    <option value="75%">Medium (75%)</option>
                    <option value="50%">Compact (50%)</option>
                  </select>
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
                    Or Pick From Media Library
                  </p>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-28 overflow-y-auto p-1">
                    {mediaLibrary.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setPendingImgUrl(m.url);
                          if (!pendingImgAlt && m.altText) {
                            setPendingImgAlt(m.altText);
                          }
                        }}
                        className={`border rounded-sm overflow-hidden h-12 ${
                          pendingImgUrl === m.url
                            ? "border-2 border-antique-leather"
                            : "border-faded-sepia/45"
                        }`}
                      >
                        <img
                          src={m.thumbnailUrl || m.url}
                          alt={m.altText || m.originalFilename}
                          className="w-full h-full object-cover"
                        />
                      </button>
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
