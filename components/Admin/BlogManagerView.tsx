"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Globe,
  Archive,
  FileText,
  MessageSquare,
  Star,
} from "lucide-react";
import {
  BlogArticle,
  BlogCategory,
  BlogComment,
  BlogMediaItem,
  BlogSettings,
  BlogStatus,
  BlogSummary,
  BlogTag,
  DEFAULT_BLOG_SETTINGS,
} from "@/types/blog";
import { BlogArticleBook } from "@/components/Blog/BlogArticleBook";

interface BlogManagerViewProps {
  csrfToken: string;
  initialView?:
    | "blogs"
    | "drafts"
    | "comments"
    | "categories"
    | "tags"
    | "media"
    | "settings";
}

export function BlogManagerView({
  csrfToken,
  initialView = "blogs",
}: BlogManagerViewProps) {
  const [view, setView] = useState(initialView);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  // Blogs list state
  const [blogs, setBlogs] = useState<BlogSummary[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sort, setSort] = useState("updated_desc");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [previewArticle, setPreviewArticle] = useState<BlogArticle | null>(null);

  // Categories / Tags / Settings / Media
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [tags, setTags] = useState<BlogTag[]>([]);
  const [settings, setSettings] = useState<BlogSettings>(DEFAULT_BLOG_SETTINGS);
  const [media, setMedia] = useState<BlogMediaItem[]>([]);
  const [commentsList, setCommentsList] = useState<BlogComment[]>([]);

  // New Category Form
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const loadMeta = useCallback(async () => {
    try {
      const res = await fetch("/api/blogs_admin.php?action=meta", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setCategories(data.categories || []);
        setTags(data.tags || []);
        if (data.settings) setSettings(data.settings);
      }
    } catch {
      // ignore
    }
  }, []);

  const loadBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        action: "list",
        page: String(page),
        sort,
      });
      const activeStatus = view === "drafts" ? "DRAFT" : statusFilter;
      if (q.trim()) params.set("q", q.trim());
      if (activeStatus) params.set("status", activeStatus);
      if (categoryFilter) params.set("category", categoryFilter);
      if (dateFrom) params.set("date_from", dateFrom);
      if (dateTo) params.set("date_to", dateTo);

      const res = await fetch(`/api/blogs_admin.php?${params.toString()}`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setBlogs(data.blogs || []);
        setCounts(data.counts || {});
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [page, sort, q, statusFilter, view, categoryFilter, dateFrom, dateTo]);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/blog_media.php?action=list", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setMedia(data.media || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/blogs_admin.php?action=comments", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setCommentsList(data.comments || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    if (view === "blogs" || view === "drafts") {
      void loadBlogs();
    } else if (view === "media") {
      void loadMedia();
    } else if (view === "comments") {
      void loadComments();
    } else {
      setLoading(false);
    }
  }, [view, loadBlogs, loadMedia, loadComments]);

  const changeStatus = async (id: number, status: BlogStatus) => {
    setNotice(null);
    const res = await fetch("/api/blogs_admin.php?action=status", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setNotice({ type: "success", text: data.message });
      await loadBlogs();
    } else {
      setNotice({ type: "error", text: data.error || "Status update failed." });
    }
  };

  const deleteBlog = async (id: number) => {
    setConfirmDeleteId(null);
    setNotice(null);
    const res = await fetch("/api/blogs_admin.php?action=delete", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setNotice({ type: "success", text: data.message });
      await loadBlogs();
    } else {
      setNotice({ type: "error", text: data.error || "Delete failed." });
    }
  };

  const openPreview = async (id: number) => {
    const res = await fetch(`/api/blogs_admin.php?action=preview&id=${id}`, {
      credentials: "same-origin",
      cache: "no-store",
    });
    const data = await res.json();
    if (res.ok && data.ok && data.blog) {
      setPreviewArticle(data.blog);
    }
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/blogs_admin.php?action=save_category", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({
        name: catName.trim(),
        slug: catSlug.trim(),
        description: catDesc.trim(),
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setCatName("");
      setCatSlug("");
      setCatDesc("");
      setNotice({ type: "success", text: data.message });
      await loadMeta();
    } else {
      setNotice({ type: "error", text: data.error || "Could not save category." });
    }
  };

  const deleteCategory = async (id: number) => {
    const res = await fetch("/api/blogs_admin.php?action=delete_category", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setNotice({ type: "success", text: data.message });
      await loadMeta();
    } else {
      setNotice({ type: "error", text: data.error || "Delete failed." });
    }
  };

  const deleteTag = async (id: number) => {
    const res = await fetch("/api/blogs_admin.php?action=delete_tag", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setNotice({ type: "success", text: data.message });
      await loadMeta();
    }
  };

  const deleteMedia = async (id: number) => {
    setNotice(null);
    const res = await fetch("/api/blog_media.php?action=delete", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setNotice({ type: "success", text: data.message });
      await loadMedia();
    } else {
      setNotice({ type: "error", text: data.error || "Delete failed." });
    }
  };

  const toggleCommentStatus = async (
    id: number,
    status: "APPROVED" | "HIDDEN"
  ) => {
    setNotice(null);
    const res = await fetch("/api/blogs_admin.php?action=toggle_comment", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setNotice({ type: "success", text: data.message });
      await loadComments();
    } else {
      setNotice({ type: "error", text: data.error || "Update failed." });
    }
  };

  const deleteComment = async (id: number) => {
    setNotice(null);
    const res = await fetch("/api/blogs_admin.php?action=delete_comment", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setNotice({ type: "success", text: data.message });
      await loadComments();
    } else {
      setNotice({ type: "error", text: data.error || "Delete failed." });
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/blogs_admin.php?action=save_settings", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setNotice({ type: "success", text: data.message });
    } else {
      setNotice({ type: "error", text: data.error || "Could not save settings." });
    }
  };

  return (
    <>
      {previewArticle && (
        <BlogArticleBook
          article={previewArticle}
          settings={settings}
          isPreview
          onClosePreview={() => setPreviewArticle(null)}
        />
      )}

      <div className="space-y-4">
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

        {/* Sub-view Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["blogs", "All Blogs"],
                [
                  "drafts",
                  counts.DRAFT ? `Drafts (${counts.DRAFT})` : "Drafts",
                ],
                ["comments", "Comments"],
                ["categories", "Categories"],
                ["tags", "Tags"],
                ["media", "Media Library"],
                ["settings", "Blog Settings"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setPage(1);
                  setView(k);
                }}
                className={`px-3 py-1.5 rounded-sm border font-chapter text-[11px] tracking-[0.12em] ${
                  view === k
                    ? "bg-antique-gold text-dark-ink border-antique-gold font-semibold"
                    : "bg-[#1c130c] text-parchment/85 border-antique-gold/25 hover:border-antique-gold/60"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <Link
            href="/admin/blogs/create"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-antique-gold bg-antique-leather text-vintage-cream hover:bg-[#5c3d29] text-xs font-chapter tracking-[0.14em]"
          >
            <Plus className="w-3.5 h-3.5 text-antique-gold" />
            <span>CREATE NEW BLOG</span>
          </Link>
        </div>

        {/* ALL BLOGS & DRAFTS VIEWS */}
        {(view === "blogs" || view === "drafts") && (
          <section className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-5 shadow-2xl space-y-4">
            {view === "drafts" ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-faded-sepia/35 pb-2.5">
                <div>
                  <h2 className="font-chapter text-base tracking-[0.14em]">
                    DRAFT CHRONICLES ({counts.DRAFT || 0})
                  </h2>
                  <p className="font-fell italic text-xs text-muted-brown">
                    Work-in-progress entries saved privately before publishing.
                  </p>
                </div>
                <Link
                  href="/admin/blogs/create"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-antique-leather text-vintage-cream text-xs font-chapter tracking-[0.12em]"
                >
                  <Plus className="w-3.5 h-3.5 text-antique-gold" />
                  <span>NEW DRAFT</span>
                </Link>
              </div>
            ) : (
              /* Status Counters */
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(["PUBLISHED", "SCHEDULED", "DRAFT", "ARCHIVED"] as BlogStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setPage(1);
                        setStatusFilter(statusFilter === st ? "" : st);
                      }}
                      className={`p-2.5 rounded-sm border text-left transition-colors ${
                        statusFilter === st
                          ? "bg-antique-leather text-vintage-cream border-antique-leather"
                          : "bg-old-paper/30 border-faded-sepia/45 hover:bg-old-paper/55"
                      }`}
                    >
                      <span className="block font-chapter text-[9.5px] tracking-[0.16em] opacity-80">
                        {st}
                      </span>
                      <span className="font-heading font-bold text-xl">
                        {counts[st] || 0}
                      </span>
                    </button>
                  )
                )}
              </div>
            )}

            {/* Filters & Search */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <div className="relative lg:col-span-2">
                <Search className="w-3.5 h-3.5 text-muted-brown absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search title, slug, or excerpt..."
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
              >
                <option value="updated_desc">Recently Updated</option>
                <option value="published_desc">Newest Published</option>
                <option value="published_asc">Oldest Published</option>
                <option value="title_asc">Title A–Z</option>
              </select>

              <div className="flex gap-1.5">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Date from"
                  className="w-1/2 px-1.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-[11px] font-ui"
                />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Date to"
                  className="w-1/2 px-1.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-[11px] font-ui"
                />
              </div>
            </div>

            {/* Table / Cards */}
            {loading ? (
              <p className="py-10 text-center font-fell italic text-sm text-muted-brown">
                Loading chronicles...
              </p>
            ) : blogs.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-faded-sepia/50 rounded-sm bg-old-paper/20 space-y-3">
                <FileText className="w-8 h-8 text-muted-brown mx-auto opacity-65" />
                <p className="font-chapter text-sm tracking-[0.14em]">
                  {view === "drafts"
                    ? "NO DRAFT CHRONICLES YET"
                    : "NO BLOG ARTICLES YET"}
                </p>
                <p className="font-body text-xs text-muted-brown max-w-md mx-auto">
                  {view === "drafts"
                    ? "Save any article as a draft from the editor to keep working on it privately before publishing."
                    : `Create your first entry for “${settings.bookTitle}” using the rich text editor.`}
                </p>
                <Link
                  href="/admin/blogs/create"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-antique-leather text-vintage-cream font-chapter text-xs tracking-[0.14em]"
                >
                  <Plus className="w-3.5 h-3.5 text-antique-gold" />
                  <span>
                    {view === "drafts"
                      ? "START A NEW DRAFT"
                      : "WRITE FIRST CHRONICLE"}
                  </span>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-ui">
                  <thead>
                    <tr className="border-b-2 border-faded-sepia/45 font-chapter text-[10px] tracking-[0.14em] text-muted-brown uppercase">
                      <th className="py-2 pr-3">Cover &amp; Title</th>
                      <th className="py-2 px-2">Category</th>
                      <th className="py-2 px-2">Author</th>
                      <th className="py-2 px-2">Date</th>
                      <th className="py-2 px-2">Status</th>
                      <th className="py-2 pl-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-faded-sepia/30">
                    {blogs.map((b) => (
                      <tr key={b.id} className="hover:bg-old-paper/25">
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-2.5">
                            {b.coverImage ? (
                              <img
                                src={b.coverImage}
                                alt={b.coverImageAlt || b.title}
                                className="w-12 h-9 object-cover rounded-sm border border-faded-sepia/50 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-9 rounded-sm border border-dashed border-faded-sepia/45 flex items-center justify-center text-[9px] text-muted-brown shrink-0">
                                None
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-heading font-bold text-sm text-dark-ink truncate max-w-[230px]">
                                  {b.title}
                                </span>
                                {b.isFeatured && (
                                  <Star className="w-3 h-3 fill-antique-gold text-antique-leather shrink-0" />
                                )}
                              </div>
                              <span className="text-[10.5px] text-muted-brown">
                                /blog/{b.slug}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-2">{b.categoryName}</td>
                        <td className="py-2.5 px-2">{b.authorName}</td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          {(b.publishedAt || b.createdAt || "").slice(0, 10)}
                        </td>
                        <td className="py-2.5 px-2">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-sm font-chapter text-[9px] tracking-[0.14em] border ${
                              b.status === "PUBLISHED"
                                ? "bg-antique-gold/30 border-antique-leather/50 text-dark-ink"
                                : b.status === "SCHEDULED"
                                ? "bg-[#59432B]/20 border-[#59432B]/60 text-dark-ink"
                                : "bg-old-paper/50 border-faded-sepia/50 text-muted-brown"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-2.5 pl-2">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              title="Preview as Book"
                              onClick={() => void openPreview(b.id)}
                              className="p-1.5 rounded border border-faded-sepia/45 hover:bg-old-paper"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            <a
                              href={`/admin/blogs/edit/${b.id}`}
                              title="Edit Chronicle"
                              className="p-1.5 rounded border border-faded-sepia/45 hover:bg-old-paper"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </a>

                            {b.status !== "PUBLISHED" ? (
                              <button
                                type="button"
                                title="Publish Now"
                                onClick={() => void changeStatus(b.id, "PUBLISHED")}
                                className="p-1.5 rounded border border-antique-leather/55 bg-antique-leather/15 hover:bg-antique-leather hover:text-vintage-cream"
                              >
                                <Globe className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                title="Unpublish to Draft"
                                onClick={() => void changeStatus(b.id, "DRAFT")}
                                className="p-1.5 rounded border border-faded-sepia/55 hover:bg-old-paper"
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {confirmDeleteId === b.id ? (
                              <button
                                type="button"
                                onClick={() => void deleteBlog(b.id)}
                                className="px-2 py-1 rounded bg-[#7C3427] text-vintage-cream text-[10px]"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                title="Delete Chronicle"
                                onClick={() => setConfirmDeleteId(b.id)}
                                className="p-1.5 rounded border border-[#7C3427]/45 text-[#7C3427] hover:bg-[#7C3427]/10"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 border-t border-faded-sepia/30 text-xs font-ui">
                <span>
                  Showing page {page} of {totalPages} ({total} total)
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-2.5 py-1 rounded border border-faded-sepia/50 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-2.5 py-1 rounded border border-faded-sepia/50 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* COMMENTS MODERATION VIEW */}
        {view === "comments" && (
          <section className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-5 shadow-2xl space-y-4">
            <h2 className="font-chapter text-base tracking-[0.14em] border-b border-faded-sepia/35 pb-2">
              READER COMMENTS ({commentsList.length})
            </h2>
            {loading ? (
              <p className="py-8 text-center font-fell italic text-sm text-muted-brown">
                Loading reader comments...
              </p>
            ) : commentsList.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-faded-sepia/50 rounded-sm bg-old-paper/20 space-y-2">
                <MessageSquare className="w-7 h-7 text-muted-brown mx-auto opacity-65" />
                <p className="font-chapter text-sm tracking-[0.14em]">
                  NO READER COMMENTS YET
                </p>
                <p className="font-body text-xs text-muted-brown">
                  Comments submitted by readers at the end of blog articles will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {commentsList.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 border border-faded-sepia/45 bg-old-paper/20 rounded-sm flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-heading font-bold text-dark-ink">
                          {c.authorName}
                        </span>
                        <span className="font-ui text-[11px] text-muted-brown">
                          on{" "}
                          <a
                            href={`/blog/${c.blogSlug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-antique-leather"
                          >
                            {c.blogTitle}
                          </a>
                        </span>
                        <span className="font-ui text-[10.5px] text-muted-brown">
                          · {c.createdAt.slice(0, 16)} UTC
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-sm font-chapter text-[9px] tracking-[0.12em] border ${
                            c.status === "HIDDEN"
                              ? "bg-[#7C3427]/15 border-[#7C3427]/45 text-[#7C3427]"
                              : "bg-antique-gold/25 border-antique-leather/45 text-dark-ink"
                          }`}
                        >
                          {c.status || "APPROVED"}
                        </span>
                      </div>
                      <p className="font-body text-xs text-dark-ink/90 whitespace-pre-wrap break-words">
                        {c.commentText}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          void toggleCommentStatus(
                            c.id,
                            c.status === "HIDDEN" ? "APPROVED" : "HIDDEN"
                          )
                        }
                        className="px-2.5 py-1 rounded-sm border border-faded-sepia/55 text-[11px] font-ui hover:bg-old-paper"
                      >
                        {c.status === "HIDDEN" ? "Approve" : "Hide"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteComment(c.id)}
                        aria-label={`Delete comment by ${c.authorName}`}
                        className="p-1.5 rounded border border-[#7C3427]/45 text-[#7C3427] hover:bg-[#7C3427]/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* CATEGORIES VIEW */}
        {view === "categories" && (
          <section className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-5 shadow-2xl space-y-5">
            <h2 className="font-chapter text-base tracking-[0.14em] border-b border-faded-sepia/35 pb-2">
              JOURNAL CATEGORIES
            </h2>

            <form
              onSubmit={saveCategory}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-old-paper/25 p-3.5 rounded-sm border border-faded-sepia/45"
            >
              <div>
                <label className="block font-chapter text-[9.5px] tracking-[0.14em] uppercase mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Architecture"
                  className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                />
              </div>
              <div>
                <label className="block font-chapter text-[9.5px] tracking-[0.14em] uppercase mb-1">
                  Slug (optional)
                </label>
                <input
                  type="text"
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  placeholder="architecture"
                  className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                />
              </div>
              <div>
                <label className="block font-chapter text-[9.5px] tracking-[0.14em] uppercase mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Brief category note"
                  className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-sm bg-antique-leather text-vintage-cream font-chapter text-xs tracking-[0.14em]"
              >
                ADD CATEGORY
              </button>
            </form>

            <div className="space-y-2">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 p-3 border border-faded-sepia/45 bg-old-paper/20 rounded-sm"
                >
                  <div>
                    <p className="font-heading font-bold text-sm">
                      {c.name}{" "}
                      <span className="font-ui text-[11px] font-normal text-muted-brown">
                        (/{c.slug} · {c.postCount || 0} posts)
                      </span>
                    </p>
                    {c.description && (
                      <p className="font-body text-xs text-muted-brown">
                        {c.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteCategory(c.id)}
                    className="p-1.5 rounded border border-[#7C3427]/45 text-[#7C3427] hover:bg-[#7C3427]/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAGS VIEW */}
        {view === "tags" && (
          <section className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-5 shadow-2xl space-y-4">
            <h2 className="font-chapter text-base tracking-[0.14em] border-b border-faded-sepia/35 pb-2">
              JOURNAL TAGS
            </h2>
            {tags.length === 0 ? (
              <p className="font-fell italic text-sm text-muted-brown">
                Tags are created automatically when you tag blog articles.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <div
                    key={t.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border border-faded-sepia/50 bg-old-paper/30 text-xs font-ui"
                  >
                    <span>
                      #{t.name} ({t.postCount || 0})
                    </span>
                    <button
                      type="button"
                      onClick={() => void deleteTag(t.id)}
                      aria-label={`Delete tag ${t.name}`}
                      className="text-[#7C3427] hover:opacity-75"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* MEDIA LIBRARY VIEW */}
        {view === "media" && (
          <section className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-5 shadow-2xl space-y-4">
            <h2 className="font-chapter text-base tracking-[0.14em] border-b border-faded-sepia/35 pb-2">
              MEDIA LIBRARY ({media.length} FILES)
            </h2>
            {media.length === 0 ? (
              <p className="font-fell italic text-sm text-muted-brown">
                Uploaded cover and inline blog images will appear here.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {media.map((m) => (
                  <div
                    key={m.id}
                    className="border border-faded-sepia/50 bg-old-paper/25 rounded-sm p-2.5 flex flex-col justify-between gap-2"
                  >
                    <img
                      src={m.thumbnailUrl || m.url}
                      alt={m.altText || m.originalFilename}
                      className="w-full h-32 object-cover rounded-sm border border-faded-sepia/40"
                    />
                    <div className="text-[11px] font-ui space-y-0.5">
                      <p className="font-semibold truncate">
                        {m.originalFilename}
                      </p>
                      <p className="text-muted-brown">
                        {Math.round(m.fileSize / 1024)} KB · {m.mimeType}
                      </p>
                      {m.blogTitle && (
                        <p className="text-antique-leather truncate">
                          Used in: {m.blogTitle}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteMedia(m.id)}
                      className="inline-flex items-center justify-center gap-1 px-2 py-1 rounded-sm border border-[#7C3427]/50 text-[#7C3427] hover:bg-[#7C3427]/10 text-[11px] font-ui"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete Unused</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SETTINGS VIEW */}
        {view === "settings" && (
          <section className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-5 shadow-2xl space-y-4">
            <h2 className="font-chapter text-base tracking-[0.14em] border-b border-faded-sepia/35 pb-2">
              BOOK TWO — JOURNAL SETTINGS
            </h2>
            <form onSubmit={saveSettings} className="space-y-3.5 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Blog Book Title
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.bookTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, bookTitle: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Author Name
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.authorName}
                    onChange={(e) =>
                      setSettings({ ...settings, authorName: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>
              </div>
              <div>
                <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                  Cover Subtitle
                </label>
                <input
                  type="text"
                  value={settings.bookSubtitle}
                  onChange={(e) =>
                    setSettings({ ...settings, bookSubtitle: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Journal Home Heading
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.journalHeading}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        journalHeading: e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>
                <div>
                  <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                    Journal Home Subtitle
                  </label>
                  <input
                    type="text"
                    value={settings.journalSubtitle}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        journalSubtitle: e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-faded-sepia/35 space-y-3">
                <div>
                  <h3 className="font-chapter text-xs tracking-[0.14em] uppercase">
                    Search Console, Bing &amp; Google Analytics 4 (Optional)
                  </h3>
                  <p className="font-ui text-[11px] text-muted-brown">
                    Leave blank unless adding your real verification tokens or GA4 Measurement ID.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                      Google Verification Code
                    </label>
                    <input
                      type="text"
                      value={settings.googleSiteVerification || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          googleSiteVerification: e.target.value,
                        })
                      }
                      placeholder="google-site-verification token"
                      className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                    />
                  </div>
                  <div>
                    <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                      Bing Verification Code
                    </label>
                    <input
                      type="text"
                      value={settings.bingSiteVerification || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          bingSiteVerification: e.target.value,
                        })
                      }
                      placeholder="msvalidate.01 token"
                      className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                    />
                  </div>
                  <div>
                    <label className="block font-chapter text-[10px] tracking-[0.14em] uppercase mb-1">
                      GA4 Measurement ID
                    </label>
                    <input
                      type="text"
                      value={settings.ga4MeasurementId || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          ga4MeasurementId: e.target.value,
                        })
                      }
                      placeholder="G-XXXXXXXXXX"
                      className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/85 text-xs font-ui"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-antique-leather text-vintage-cream font-chapter text-xs tracking-[0.16em]"
              >
                SAVE JOURNAL SETTINGS
              </button>
            </form>
          </section>
        )}
      </div>
    </>
  );
}
