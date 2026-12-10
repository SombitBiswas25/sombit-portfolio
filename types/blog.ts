export type BlogStatus = "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";

export interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  postCount?: number;
}

export interface BlogTag {
  id: number;
  name: string;
  slug: string;
  postCount?: number;
}

export interface BlogSettings {
  bookTitle: string;
  bookSubtitle: string;
  authorName: string;
  journalHeading: string;
  journalSubtitle: string;
}

export interface BlogSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  coverImageAlt: string;
  authorName: string;
  status?: BlogStatus;
  categoryId?: number | null;
  categoryName?: string;
  category?: BlogCategory | null;
  isFeatured: boolean;
  readingTimeMinutes: number;
  publishedAt: string | null;
  createdAt?: string;
  updatedAt?: string;
  tags: BlogTag[];
}

export interface BlogArticle extends BlogSummary {
  content: string;
  coverImageCaption: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  prevArticle?: { title: string; slug: string } | null;
  nextArticle?: { title: string; slug: string } | null;
}

export interface BlogMediaItem {
  id: number;
  blogId: number | null;
  blogTitle: string | null;
  url: string;
  thumbnailUrl: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  altText: string;
  caption: string;
  createdAt: string;
}

export const DEFAULT_BLOG_SETTINGS: BlogSettings = {
  bookTitle: "THE CHRONICLES OF SOMBIT",
  bookSubtitle: "THOUGHTS, IDEAS, KNOWLEDGE & EXPERIENCES",
  authorName: "SOMBIT BISWAS",
  journalHeading: "THE JOURNAL",
  journalSubtitle: "Explore the thoughts and stories written over time.",
};
