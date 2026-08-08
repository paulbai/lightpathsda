"use client";
// app/(main)/library/egw/[book]/page.tsx — chapter list for an in-app EGW book.
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { getEgwBook, readEgwPosition, type EgwPosition } from "@/lib/egw";

export default function EgwBookPage() {
  const params = useParams<{ book: string }>();
  const book = getEgwBook(params.book);
  if (!book) notFound();

  const [position, setPosition] = useState<EgwPosition | null>(null);
  useEffect(() => {
    const p = readEgwPosition();
    if (p?.slug === book!.slug) setPosition(p);
  }, [book]);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex items-center gap-3">
        <Link
          href="/library"
          aria-label="Back to Library"
          className="btn-soft flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        >
          <Icon name="chevron-left" size={18} />
        </Link>
        <div>
          <h1 className="font-display text-2xl leading-tight text-brand-navy">{book!.title}</h1>
          <p className="text-sm text-muted">
            Ellen G. White · {book!.year} · {book!.chapters.length} chapters · reads offline
          </p>
        </div>
      </header>

      {position && (
        <Link
          href={`/library/egw/${book!.slug}/${position.chapter}`}
          className="glass flex items-center justify-between rounded-3xl p-4 transition active:translate-y-px"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gold/20 text-brand-amber shadow-soft">
              <Icon name="lamp" size={20} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
                Continue reading
              </p>
              <p className="font-display text-[15px] text-brand-navy">
                Chapter {position.chapter}
              </p>
            </div>
          </div>
          <Icon name="chevron-right" size={18} className="text-brand-muted" />
        </Link>
      )}

      <ol className="space-y-1.5">
        {book!.chapters.map((chapter) => (
          <li key={chapter.n}>
            <Link
              href={`/library/egw/${book!.slug}/${chapter.n}`}
              className="glass flex items-center gap-3 rounded-2xl px-4 py-3 transition active:translate-y-px"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-gold/15 font-display text-[13px] font-semibold text-brand-amber">
                {chapter.n}
              </span>
              <span className="min-w-0 flex-1 truncate text-[14.5px] font-medium text-brand-navy">
                {chapter.title}
              </span>
              <Icon name="chevron-right" size={16} className="shrink-0 text-brand-muted" />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
