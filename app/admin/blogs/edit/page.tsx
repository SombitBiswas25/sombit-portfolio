"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/Admin/AdminShell";
import { BlogEditorForm } from "@/components/Admin/BlogEditorForm";

export default function AdminEditBlogPage() {
  const [blogId, setBlogId] = useState<number>(0);

  useEffect(() => {
    const pathMatch = window.location.pathname.match(
      /\/admin\/blogs\/edit\/(\d+)/
    );
    if (pathMatch && pathMatch[1]) {
      setBlogId(Number(pathMatch[1]));
      return;
    }
    const qId = new URLSearchParams(window.location.search).get("id");
    if (qId && /^\d+$/.test(qId)) {
      setBlogId(Number(qId));
    }
  }, []);

  return (
    <AdminShell activePath="/admin/blogs" pageTitle="EDIT CHRONICLE">
      {(auth) =>
        blogId > 0 ? (
          <BlogEditorForm
            mode="edit"
            blogId={blogId}
            csrfToken={auth.csrfToken || ""}
            defaultAuthor={auth.username || "Sombit Biswas"}
          />
        ) : (
          <div className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-6 text-center font-chapter text-xs">
            RESOLVING CHRONICLE ENTRY...
          </div>
        )
      }
    </AdminShell>
  );
}
