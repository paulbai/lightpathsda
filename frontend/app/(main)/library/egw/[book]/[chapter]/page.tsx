"use client";
// app/(main)/library/egw/[book]/[chapter]/page.tsx — EGW reading view.
// Same reading experience as the Bible: serif text, Listen, prev/next,
// position saved on-device, offline once visited.
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { getEgwBook, loadEgwChapter, saveEgwPosition, type EgwChapter } from "@/lib/egw";
import { useSpeech } from "@/lib/hooks/useSpeech";

export default function EgwChapterPage() {
  const params = useParams<{ book: string; chapter: string }>();
  const book = getEgwBook(params.book);
  const chapterNum = Number(params.chapter);
  const valid =
    !!book && Number.isInteger(chapterNum) && chapterNum >= 1 && chapterNum <= (book?.chapters.length ?? 0);
  if (!valid) notFound();

  const [chapter, setChapter] = useState<EgwChapter | null>(null);
  const [error, setError] = useState(false);
  const { supported: canSpeak, speaking, speak, stop } = useSpeech();

  useEffect(() => {
    let cancelled = false;
    setChapter(null);
    setError(false);
    stop();
    loadEgwChapter(book!.slug, chapterNum)
      .then((ch) => {
        if (cancelled) return;
        setChapter(ch);
        saveEgwPosition({ slug: book!.slug, title: book!.title, chapter: chapterNum });
        window.scrollTo({ top: 0 });
      })
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.book, params.chapter]);

  const prev = chapterNum > 1 ? chapterNum - 1 : null;
  const next = chapterNum < book!.chapters.length ? chapterNum + 1 : null;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/library/egw/${book!.slug}`}
            aria-label={`All chapters of ${book!.title}`}
            className="btn-soft flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          >
            <Icon name="chevron-left" size={18} />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-brand-amber">
              {book!.title}
            </p>
            <h1 className="truncate font-display text-lg leading-tight text-brand-navy sm:text-xl">
              {chapterNum}. {chapter?.title ?? book!.chapters[chapterNum - 1]?.title}
            </h1>
          </div>
        </div>
        {canSpeak && chapter && (
          <button
            onClick={() =>
              speaking ? stop() : speak(`${chapter.title}. ${chapter.paragraphs.join(" ")}`)
            }
            aria-label={speaking ? "Stop reading aloud" : "Read chapter aloud"}
            className={`btn-soft flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ${
              speaking ? "text-brand-amber" : "text-brand-navy"
            }`}
          >
            <Icon name={speaking ? "close" : "speaker"} size={16} />
            {speaking ? "Stop" : "Listen"}
          </button>
        )}
      </header>

      {error && (
        <p className="rounded-2xl bg-category-education/10 px-4 py-3 text-sm text-category-education-ink">
          Couldn&apos;t load this chapter. Check your connection and try again.
        </p>
      )}

      {!chapter && !error && (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="glass h-20 animate-fade-in rounded-2xl" />
          ))}
        </div>
      )}

      {chapter && (
        <article className="glass rounded-3xl p-5 sm:p-7">
          <div className="space-y-4 font-display text-[16.5px] leading-8 text-brand-slate">
            {chapter.paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </article>
      )}

      <div className="flex gap-3 pb-2">
        {prev ? (
          <Link
            href={`/library/egw/${book!.slug}/${prev}`}
            className="btn-soft flex h-10 flex-1 items-center justify-center gap-1 rounded-2xl text-sm font-medium text-brand-navy"
          >
            <Icon name="chevron-left" size={16} />
            Chapter {prev}
          </Link>
        ) : (
          <span className="flex-1" />
        )}
        {next ? (
          <Link
            href={`/library/egw/${book!.slug}/${next}`}
            className="btn-soft flex h-10 flex-1 items-center justify-center gap-1 rounded-2xl text-sm font-medium text-brand-navy"
          >
            Chapter {next}
            <Icon name="chevron-right" size={16} />
          </Link>
        ) : (
          <span className="flex-1" />
        )}
      </div>

      <p className="pb-2 text-center text-[10.5px] text-muted">
        Public domain text · Project Gutenberg edition
      </p>
    </div>
  );
}
