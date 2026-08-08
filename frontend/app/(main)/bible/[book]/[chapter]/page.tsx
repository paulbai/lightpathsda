"use client";
// app/(main)/bible/[book]/[chapter]/page.tsx — the reading view.
//
// Serif scripture text with gold verse numbers, prev/next across book
// boundaries, listen-aloud (TTS), and the reading position saved on-device
// for "Continue reading" on the Bible home.
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import {
  TRANSLATIONS,
  adjacentChapter,
  getBook,
  getTranslation,
  loadBook,
  saveLastPosition,
  type BibleChapter,
  type Translation,
} from "@/lib/bible";
import { useSpeech } from "@/lib/hooks/useSpeech";

export default function ChapterPage() {
  const params = useParams<{ book: string; chapter: string }>();
  const book = getBook(params.book);
  const chapterNum = Number(params.chapter);
  const valid = !!book && Number.isInteger(chapterNum) && chapterNum >= 1 && chapterNum <= (book?.chapters ?? 0);
  if (!valid) notFound();

  const [chapter, setChapter] = useState<BibleChapter | null>(null);
  const [edition, setEdition] = useState<Translation>("kjv");
  const [error, setError] = useState(false);
  const { supported: canSpeak, speaking, speak, stop } = useSpeech();

  useEffect(() => {
    let cancelled = false;
    const translation = getTranslation();
    setEdition(translation);
    setChapter(null);
    setError(false);
    stop();
    loadBook(book!.slug, translation)
      .then((chapters) => {
        if (cancelled) return;
        setChapter(chapters[chapterNum - 1] ?? null);
        saveLastPosition({ slug: book!.slug, name: book!.name, chapter: chapterNum });
        window.scrollTo({ top: 0 });
      })
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.book, params.chapter]);

  const prev = adjacentChapter(book!.slug, chapterNum, -1);
  const next = adjacentChapter(book!.slug, chapterNum, 1);

  const navBtn = (target: { slug: string; chapter: number } | null, dir: -1 | 1) =>
    target ? (
      <Link
        href={`/bible/${target.slug}/${target.chapter}`}
        aria-label={dir === -1 ? "Previous chapter" : "Next chapter"}
        className="btn-soft flex h-10 flex-1 items-center justify-center gap-1 rounded-2xl text-sm font-medium text-brand-navy"
      >
        {dir === -1 && <Icon name="chevron-left" size={16} />}
        {target.slug === book!.slug
          ? `Chapter ${target.chapter}`
          : `${getBook(target.slug)?.name} ${target.chapter}`}
        {dir === 1 && <Icon name="chevron-right" size={16} />}
      </Link>
    ) : (
      <span className="flex-1" />
    );

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={`/bible/${book!.slug}`}
            aria-label={`All chapters of ${book!.name}`}
            className="btn-soft flex h-9 w-9 items-center justify-center rounded-full"
          >
            <Icon name="chevron-left" size={18} />
          </Link>
          <div>
            <h1 className="font-display text-xl leading-tight text-brand-navy sm:text-2xl">
              {book!.name} {chapterNum}
            </h1>
            <p className="text-[11px] text-muted">{TRANSLATIONS[edition].label}</p>
          </div>
        </div>
        {canSpeak && chapter && (
          <button
            onClick={() =>
              speaking
                ? stop()
                : speak(
                    `${book!.name}, chapter ${chapterNum}. ` +
                      chapter.verses.map((v) => v.text).join(" "),
                  )
            }
            aria-label={speaking ? "Stop reading aloud" : "Read chapter aloud"}
            className={`btn-soft flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ${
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
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="glass h-16 animate-fade-in rounded-2xl" />
          ))}
        </div>
      )}

      {chapter && (
        <article className="glass rounded-3xl p-5 sm:p-7">
          <div className="space-y-3 font-display text-[17px] leading-8 text-brand-slate">
            {chapter.verses.map((verse) => (
              <p key={verse.v}>
                <sup className="mr-1.5 select-none text-[11px] font-semibold text-brand-amber">
                  {verse.v}
                </sup>
                {verse.text}
              </p>
            ))}
          </div>
        </article>
      )}

      <div className="flex gap-3 pb-2">
        {navBtn(prev, -1)}
        {navBtn(next, 1)}
      </div>
    </div>
  );
}
