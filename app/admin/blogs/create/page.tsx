"use client";

import React from "react";
import { AdminShell } from "@/components/Admin/AdminShell";
import { BlogEditorForm } from "@/components/Admin/BlogEditorForm";

export default function AdminCreateBlogPage() {
  return (
    <AdminShell activePath="/admin/blogs/create" pageTitle="CREATE NEW CHRONICLE">
      {(auth) => (
        <BlogEditorForm
          mode="create"
          csrfToken={auth.csrfToken || ""}
          defaultAuthor={auth.username || "Sombit Biswas"}
        />
      )}
    </AdminShell>
  );
}
