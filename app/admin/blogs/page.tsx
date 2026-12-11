"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AdminShell } from "@/components/Admin/AdminShell";
import { BlogManagerView } from "@/components/Admin/BlogManagerView";

function BlogsAdminContent() {
  const searchParams = useSearchParams();
  const rawView = searchParams.get("view") || "blogs";
  const view = (
    [
      "blogs",
      "drafts",
      "comments",
      "categories",
      "tags",
      "media",
      "settings",
    ].includes(rawView)
      ? rawView
      : "blogs"
  ) as
    | "blogs"
    | "drafts"
    | "comments"
    | "categories"
    | "tags"
    | "media"
    | "settings";

  const activePath =
    view === "blogs"
      ? "/admin/blogs"
      : view === "drafts"
      ? "/admin/blogs/drafts"
      : `/admin/blogs?view=${view}`;

  return (
    <AdminShell activePath={activePath} pageTitle="BLOG MANAGEMENT">
      {(auth) => (
        <BlogManagerView
          csrfToken={auth.csrfToken || ""}
          initialView={view}
        />
      )}
    </AdminShell>
  );
}

export default function AdminBlogsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#100D09] text-antique-gold flex items-center justify-center font-chapter text-xs tracking-widest">
          OPENING BLOG ARCHIVE...
        </main>
      }
    >
      <BlogsAdminContent />
    </Suspense>
  );
}
