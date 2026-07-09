"use client";
// app/(main)/bible/[book]/page.tsx — chapter picker for one book.
import Link from "next/link";
import { notFound, useParams } from "next/navigation";

import { Icon } from "@/components/ui/Icon";
import { getBook } from "@/lib/bible";

export default function BookPage() {
  const params = useParams<{ book: string }>();
  const book = getBook(params.book);
  if (!book) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex items-center gap-3">
        <Link
          href="/bible"
          aria-label="All books"
          className="btn-soft flex h-9 w-9 items-center justify-center rounded-full"
        >
          <Icon name="chevron-left" size={18} />
        </Link>
        <div>
          <h1 className="font-display text-2xl text-brand-navy">{book.name}</h1>
          <p className="text-sm text-muted">
            {book.chapters} chapter{book.chapters > 1 ? "s" : ""} · KJV
          </p>
        </div>
      </header>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
        {Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => (
          <Link
            key={n}
            href={`/bible/${book.slug}/${n}`}
            className="glass flex h-12 items-center justify-center rounded-2xl font-display text-[15px] font-semibold text-brand-navy transition active:translate-y-px"
          >
            {n}
          </Link>
        ))}
      </div>
    </div>
  );
}
