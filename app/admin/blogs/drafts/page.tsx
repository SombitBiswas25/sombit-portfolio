"use client";

import React from "react";
import { AdminShell } from "@/components/Admin/AdminShell";
import { BlogManagerView } from "@/components/Admin/BlogManagerView";

export default function AdminBlogDraftsPage() {
  return (
    <AdminShell activePath="/admin/blogs/drafts" pageTitle="DRAFT CHRONICLES">
      {(auth) => (
        <BlogManagerView
          csrfToken={auth.csrfToken || ""}
          initialView="drafts"
        />
      )}
    </AdminShell>
  );
}
