import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found (404) — The Story of Sombit",
  description:
    "The requested page could not be found in The Story & Chronicles of Sombit.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-[#100D09] text-vintage-cream flex items-center justify-center p-6">
      <div className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-8 max-w-md text-center space-y-4 shadow-2xl">
        <p className="font-chapter text-xs tracking-[0.22em] text-muted-brown uppercase">
          Missing Folio · 404
        </p>
        <h1 className="font-chapter text-xl tracking-[0.14em]">
          PAGE NOT FOUND
        </h1>
        <p className="font-fell italic text-sm text-muted-brown">
          This leaf does not exist in the public archive. Return to the main
          manuscript or explore the journal.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="px-4 py-2 rounded-sm bg-antique-leather text-vintage-cream font-chapter text-xs tracking-[0.14em]"
          >
            MY JOURNEY
          </Link>
          <Link
            href="/journey"
            className="px-4 py-2 rounded-sm border border-antique-leather text-dark-ink font-chapter text-xs tracking-[0.14em]"
          >
            CHAPTERS
          </Link>
          <Link
            href="/blog"
            className="px-4 py-2 rounded-sm border border-antique-leather text-dark-ink font-chapter text-xs tracking-[0.14em]"
          >
            MY BLOG
          </Link>
        </div>
      </div>
    </main>
  );
}
