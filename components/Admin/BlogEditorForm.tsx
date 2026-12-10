"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Save,
  Eye,
  Upload,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Star,
} from "lucide-react";
import {
  BlogArticle,
  BlogCategory,
  BlogSettings,
  BlogStatus,
  BlogTag,
  DEFAULT_BLOG_SETTINGS,
} from "@/types/blog";
import { RichTextEditor } from "./RichTextEditor";
import { BlogArticleBook } from "@/components/Blog/BlogArticleBook";

interface BlogEditorFormProps {
  mode: "create" | "edit";
  blogId?: number;
  csrfToken: string;
  defaultAuthor: string;
}

function makeSlug(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function toDatetimeLocalValue(utcStr: string | null): string {
  if (!utcStr) return "";
  try {
    const iso = utcStr.includes("T") ? utcStr : utcStr.replace(" ", "T") + "Z";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  } catch {
    return "";
  }
}

export function BlogEditorForm({
  mode,
  blogId,
  csrfToken,
  defaultAuthor,
}: BlogEditorFormProps) {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [existingTags, setExistingTags] = useState<BlogTag[]>([]);
  const [settings, setSettings] = useState<BlogSettings>(DEFAULT_BLOG_SETTINGS);

  const [savedId, setSavedId] = useState<number>(blogId || 0);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(mode === "edit");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState<number>(0);
  const [status, setStatus] = useState<BlogStatus>("DRAFT");
  const [isFeatured, setIsFeatured] = useState(false);
  const [authorName, setAuthorName] = useState(defaultAuthor || "Sombit Biswas");
  const [tagsText, setTagsText] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverAlt, setCoverAlt] = useState("");
  const [coverCaption, setCoverCaption] = useState("");
  const [publishedAtLocal, setPublishedAtLocal] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");

  const [coverUploading, setCoverUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const metaRes = await fetch("/api/blogs_admin.php?action=meta", {
          credentials: "same-origin",
          cache: "no-store",
        });
        const metaData = await metaRes.json();
        if (metaRes.ok && metaData.ok) {
          setCategories(metaData.categories || []);
          setExistingTags(metaData.tags || []);
          if (metaData.settings) setSettings(metaData.settings);
          if (mode === "create" && metaData.categories?.length > 0) {
            setCategoryId(metaData.categories[0].id);
          }
        }

        if (mode === "edit" && blogId) {
          const postRes = await fetch(
            `/api/blogs_admin.php?action=get&id=${blogId}`,
            {
              credentials: "same-origin",
              cache: "no-store",
            }
          );
          const postData = await postRes.json();
          if (!postRes.ok || !postData.ok || !postData.blog) {
            throw new Error(postData.error || "Unable to load chronicle.");
          }
          const b = postData.blog;
          setSavedId(b.id);
          setTitle(b.title || "");
          setSlug(b.slug || "");
          setExcerpt(b.excerpt || "");
          setContent(b.content || "");
          setCategoryId(b.categoryId || (metaData.categories?.[0]?.id ?? 0));
          setStatus(b.status || "DRAFT");
          setIsFeatured(Boolean(b.isFeatured));
          setAuthorName(b.authorName || defaultAuthor || "Sombit Biswas");
          setTagsText(
            Array.isArray(b.tags)
              ? b.tags.map((t: BlogTag) => t.name).join(", ")
              : ""
          );
          setCoverImage(b.coverImage || "");
          setCoverAlt(b.coverImageAlt || "");
          setCoverCaption(b.coverImageCaption || "");
          setPublishedAtLocal(toDatetimeLocalValue(b.publishedAt));
          setSeoTitle(b.seoTitle || "");
          setSeoDescription(b.seoDescription || "");
          setSeoKeywords(b.seoKeywords || "");
        }
      } catch (err) {
        setNotice({
          type: "error",
          text:
            err instanceof Error ? err.message : "Failed to initialize editor.",
        });
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [mode, blogId, defaultAuthor]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(makeSlug(val));
    }
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setNotice({
        type: "error",
        text: "Cover image must be PNG, JPG, or WebP.",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice({
        type: "error",
        text: "Cover image must be 5 MB or smaller.",
      });
      return;
    }

    setCoverUploading(true);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (coverAlt) fd.append("altText", coverAlt);
      if (coverCaption) fd.append("caption", coverCaption);
      if (savedId > 0) fd.append("blogId", String(savedId));

      const res = await fetch("/api/upload.php", {
        method: "POST",
        credentials: "same-origin",
        headers: { "X-CSRF-Token": csrfToken },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.url) {
        throw new Error(data.error || "Cover upload failed.");
      }
      setCoverImage(data.url);
      setNotice({ type: "success", text: "Cover image uploaded." });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Cover upload failed.",
      });
    } finally {
      setCoverUploading(false);
    }
  };

  const submitBlog = async (overrideStatus?: BlogStatus) => {
    setNotice(null);
    const targetStatus = overrideStatus || status;

    if (title.trim().length < 2) {
      setNotice({ type: "error", text: "Please enter a blog title." });
      return;
    }
    if (slug.trim().length < 2) {
      setNotice({ type: "error", text: "Please enter a valid slug." });
      return;
    }
    if (excerpt.trim().length < 5) {
      setNotice({
        type: "error",
        text: "Please enter a short description / excerpt.",
      });
      return;
    }
    if (!content.trim() || content.trim() === "<p></p>") {
      setNotice({ type: "error", text: "Please write main blog content." });
      return;
    }
    if (!categoryId) {
      setNotice({ type: "error", text: "Please choose a category." });
      return;
    }

    let publishedAtIso: string | null = null;
    if (publishedAtLocal) {
      const parsed = new Date(publishedAtLocal);
      if (!Number.isNaN(parsed.getTime())) {
        publishedAtIso = parsed.toISOString();
      }
    }
    if (targetStatus === "SCHEDULED" && !publishedAtIso) {
      setNotice({
        type: "error",
        text: "Please select a future publication date and time for Scheduled status.",
      });
      return;
    }

    const tagsArray = tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const res = await fetch("/api/blogs_admin.php?action=save", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          id: savedId > 0 ? savedId : undefined,
          title: title.trim(),
          slug: slug.trim(),
          excerpt: excerpt.trim(),
          content,
          coverImage,
          coverImageAlt: coverAlt.trim(),
          coverImageCaption: coverCaption.trim(),
          authorName: authorName.trim() || defaultAuthor,
          categoryId,
          status: targetStatus,
          isFeatured,
          seoTitle: seoTitle.trim(),
          seoDescription: seoDescription.trim(),
          seoKeywords: seoKeywords.trim(),
          publishedAt: publishedAtIso,
          tags: tagsArray,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to save chronicle.");
      }

      setSavedId(data.id);
      setStatus(data.status || targetStatus);
      setSlug(data.slug || slug);
      setNotice({
        type: "success",
        text:
          data.message +
          (targetStatus === "PUBLISHED"
            ? ` Live at /blog/${data.slug}`
            : ""),
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Save failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  const previewArticle: BlogArticle = {
    id: savedId || 0,
    title: title || "Untitled Chronicle",
    slug: slug || "preview",
    excerpt: excerpt || "Excerpt preview...",
    content: content || "<p>Start writing to preview pages.</p>",
    coverImage,
    coverImageAlt: coverAlt || title,
    coverImageCaption: coverCaption,
    authorName: authorName || "Sombit Biswas",
    status,
    isFeatured,
    readingTimeMinutes: Math.max(
      1,
      Math.ceil(
        (content.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length || 1) /
          200
      )
    ),
    seoTitle,
    seoDescription,
    seoKeywords,
    publishedAt: publishedAtLocal || new Date().toISOString(),
    category: categories.find((c) => c.id === categoryId) || null,
    tags: tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .map((name, i) => ({ id: i, name, slug: makeSlug(name) })),
  };

  if (loading) {
    return (
      <div className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-8 text-center">
        <p className="font-chapter text-xs tracking-[0.2em]">
          LOADING MANUSCRIPT EDITOR...
        </p>
      </div>
    );
  }

  return (
    <>
      {previewOpen && (
        <BlogArticleBook
          article={previewArticle}
          settings={settings}
          isPreview
          onClosePreview={() => setPreviewOpen(false)}
        />
      )}

      <div className="space-y-4">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-1.5 text-xs font-ui text-parchment/85 hover:text-vintage-cream"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-antique-gold" />
            <span>Back to All Blogs</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-antique-gold/55 bg-[#24170f] text-vintage-cream hover:border-antique-gold text-xs font-chapter tracking-[0.12em]"
            >
              <Eye className="w-3.5 h-3.5 text-antique-gold" />
              <span>PREVIEW AS BOOK</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void submitBlog("DRAFT")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-old-paper/45 bg-deep-leather text-vintage-cream hover:border-antique-gold text-xs font-ui disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void submitBlog("PUBLISHED")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-antique-gold bg-antique-leather text-vintage-cream hover:bg-[#5c3d29] text-xs font-chapter tracking-[0.14em] disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5 text-antique-gold" />
              <span>
                {saving
                  ? "INSCRIBING..."
                  : status === "SCHEDULED"
                  ? "SAVE SCHEDULE"
                  : "PUBLISH CHRONICLE"}
              </span>
            </button>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className={`flex items-center gap-2 p-3 rounded border text-sm font-ui ${
              notice.type === "error"
                ? "border-red-400/50 bg-red-950/60 text-red-100"
                : "border-antique-gold/60 bg-antique-leather/60 text-vintage-cream"
            }`}
          >
            {notice.type === "error" ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-300" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-antique-gold" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Main Editor Grid */}
        <div className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-5 sm:p-6 shadow-2xl space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left 2 Columns: Title, Slug, Excerpt, Rich Text Editor */}
            <div className="lg:col-span-2 space-y-4">
              <div>
                <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                  Blog Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="The Evolution of Modern Web Architecture"
                  className="w-full px-3 py-2 rounded-sm border border-faded-sepia/65 bg-vintage-cream/85 text-dark-ink font-heading font-semibold text-base focus:outline-none focus:border-antique-leather"
                />
              </div>

              <div>
                <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                  URL Slug * (/blog/{slug || "your-slug"})
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setSlug(makeSlug(e.target.value));
                  }}
                  placeholder="evolution-of-modern-web-architecture"
                  className="w-full px-3 py-1.5 rounded-sm border border-faded-sepia/65 bg-vintage-cream/85 text-dark-ink font-ui text-xs focus:outline-none focus:border-antique-leather"
                />
              </div>

              <div>
                <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                  Short Description / Excerpt *
                </label>
                <textarea
                  rows={2}
                  required
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="A concise summary shown on the Journal Table of Contents and search previews..."
                  className="w-full px-3 py-1.5 rounded-sm border border-faded-sepia/65 bg-vintage-cream/85 text-dark-ink font-body text-xs focus:outline-none focus:border-antique-leather"
                />
              </div>

              <div>
                <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                  Main Blog Content * (Rich Text Editor)
                </label>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  csrfToken={csrfToken}
                  blogId={savedId || undefined}
                />
              </div>
            </div>

            {/* Right Column: Publishing, Category, Cover Image, Tags, SEO */}
            <div className="space-y-4">
              {/* Publication & Status */}
              <div className="p-3.5 border border-faded-sepia/50 bg-old-paper/25 rounded-sm space-y-3">
                <h2 className="font-chapter text-xs tracking-[0.16em] border-b border-faded-sepia/35 pb-1">
                  PUBLICATION
                </h2>

                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Status *
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as BlogStatus)}
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  >
                    <option value="DRAFT">DRAFT (Private)</option>
                    <option value="PUBLISHED">PUBLISHED (Public)</option>
                    <option value="SCHEDULED">SCHEDULED (Auto-Publish)</option>
                    <option value="ARCHIVED">ARCHIVED (Hidden)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Publication Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    value={publishedAtLocal}
                    onChange={(e) => setPublishedAtLocal(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>

                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Category *
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Author
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>

                <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-antique-leather"
                  />
                  <Star className="w-3.5 h-3.5 text-antique-leather" />
                  <span className="font-chapter text-[10px] tracking-[0.14em] uppercase">
                    Featured Chronicle
                  </span>
                </label>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void submitBlog()}
                  className="w-full py-2 rounded-sm bg-antique-leather text-vintage-cream hover:bg-deep-leather font-chapter text-xs tracking-[0.16em] disabled:opacity-60"
                >
                  {saving ? "SAVING..." : "SAVE WITH SELECTED STATUS"}
                </button>
              </div>

              {/* Cover Image Upload */}
              <div className="p-3.5 border border-faded-sepia/50 bg-old-paper/25 rounded-sm space-y-2.5">
                <h2 className="font-chapter text-xs tracking-[0.16em] border-b border-faded-sepia/35 pb-1">
                  COVER IMAGE
                </h2>

                {coverImage ? (
                  <div className="space-y-2">
                    <img
                      src={coverImage}
                      alt={coverAlt || "Cover preview"}
                      className="w-full h-36 object-cover rounded-sm border border-faded-sepia/55"
                    />
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream text-[10px] font-chapter cursor-pointer">
                        <Upload className="w-3 h-3 text-antique-gold" />
                        <span>{coverUploading ? "UPLOADING..." : "REPLACE"}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          disabled={coverUploading}
                          onChange={handleUploadCover}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setCoverImage("")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#7C3427]/60 text-[#7C3427] text-[10px] font-ui"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-1.5 p-4 border-2 border-dashed border-faded-sepia/55 rounded-sm bg-vintage-cream/65 cursor-pointer hover:bg-old-paper/45">
                    <Upload className="w-4 h-4 text-antique-leather" />
                    <span className="font-chapter text-[10px] tracking-[0.14em]">
                      {coverUploading ? "UPLOADING..." : "UPLOAD COVER IMAGE"}
                    </span>
                    <span className="font-ui text-[10px] text-muted-brown">
                      PNG, JPG, WebP · Max 5 MB
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={coverUploading}
                      onChange={handleUploadCover}
                      className="hidden"
                    />
                  </label>
                )}

                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Cover Alt Text
                  </label>
                  <input
                    type="text"
                    value={coverAlt}
                    onChange={(e) => setCoverAlt(e.target.value)}
                    placeholder="Accessible description of cover image"
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Cover Caption
                  </label>
                  <input
                    type="text"
                    value={coverCaption}
                    onChange={(e) => setCoverCaption(e.target.value)}
                    placeholder="Optional caption under cover plate"
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>
              </div>

              {/* Tags */}
              <div className="p-3.5 border border-faded-sepia/50 bg-old-paper/25 rounded-sm space-y-2">
                <h2 className="font-chapter text-xs tracking-[0.16em] border-b border-faded-sepia/35 pb-1">
                  TAGS
                </h2>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Next.js, Architecture, Teaching"
                  className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                />
                {existingTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {existingTags.slice(0, 10).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          const list = tagsText
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean);
                          if (!list.includes(t.name)) {
                            setTagsText([...list, t.name].join(", "));
                          }
                        }}
                        className="px-1.5 py-0.5 rounded-sm border border-faded-sepia/45 bg-vintage-cream/70 text-[10px] font-ui hover:bg-old-paper"
                      >
                        + {t.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* SEO Metadata */}
              <div className="p-3.5 border border-faded-sepia/50 bg-old-paper/25 rounded-sm space-y-2.5">
                <h2 className="font-chapter text-xs tracking-[0.16em] border-b border-faded-sepia/35 pb-1">
                  SEO METADATA (OPTIONAL)
                </h2>
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    SEO Title
                  </label>
                  <input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="Defaults to blog title"
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    SEO Description
                  </label>
                  <textarea
                    rows={2}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="Defaults to excerpt"
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    SEO Keywords
                  </label>
                  <input
                    type="text"
                    value={seoKeywords}
                    onChange={(e) => setSeoKeywords(e.target.value)}
                    placeholder="web development, full stack, sombit biswas"
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
