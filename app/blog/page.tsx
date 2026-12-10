import type { Metadata } from "next";
import { BlogJournalBook } from "@/components/Blog/BlogJournalBook";

export const metadata: Metadata = {
  title: "The Chronicles of Sombit — Journal of Sombit Biswas",
  description:
    "Explore the thoughts, tutorials, engineering chronicles, and experiences written by Sombit Biswas.",
  openGraph: {
    type: "website",
    url: "https://sombit.itztec.com/blog",
    title: "The Chronicles of Sombit — Journal of Sombit Biswas",
    description:
      "Every thought has a story. Every story deserves a page.",
  },
};

export default function BlogIndexPage() {
  return <BlogJournalBook />;
}
