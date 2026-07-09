// lib/bible.ts — KJV loader. Books are static JSON in /public/bible/kjv/,
// fetched on demand (~10–200KB each) and cached offline by the service worker.
import { BIBLE_BOOKS, type BibleBook } from "@/lib/data/bible-manifest";

export interface BibleVerse {
  v: number;
  text: string;
}
export interface BibleChapter {
  chapter: number;
  verses: BibleVerse[];
}

const bookCache = new Map<string, BibleChapter[]>();

export function getBook(slug: string): BibleBook | undefined {
  return BIBLE_BOOKS.find((b) => b.slug === slug);
}

export async function loadBook(slug: string): Promise<BibleChapter[]> {
  const cached = bookCache.get(slug);
  if (cached) return cached;

  const book = getBook(slug);
  if (!book) throw new Error(`Unknown book: ${slug}`);

  const res = await fetch(`/bible/kjv/${book.file}`);
  if (!res.ok) throw new Error(`Failed to load ${book.name}`);
  const raw = (await res.json()) as {
    chapters: { chapter: string; verses: { verse: string; text: string }[] }[];
  };

  const chapters: BibleChapter[] = raw.chapters.map((c) => ({
    chapter: Number(c.chapter),
    verses: c.verses.map((v) => ({ v: Number(v.verse), text: v.text })),
  }));
  bookCache.set(slug, chapters);
  return chapters;
}

// -- Reading position (device-local, like everything else) -------------------
const LAST_READ_KEY = "lp_bible_last";

export interface LastRead {
  slug: string;
  name: string;
  chapter: number;
}

export function readLastPosition(): LastRead | null {
  try {
    const raw = localStorage.getItem(LAST_READ_KEY);
    return raw ? (JSON.parse(raw) as LastRead) : null;
  } catch {
    return null;
  }
}

export function saveLastPosition(position: LastRead): void {
  try {
    localStorage.setItem(LAST_READ_KEY, JSON.stringify(position));
  } catch {
    /* storage blocked */
  }
}

/** Previous/next chapter across book boundaries (canonical order). */
export function adjacentChapter(
  slug: string,
  chapter: number,
  delta: 1 | -1,
): { slug: string; chapter: number } | null {
  const idx = BIBLE_BOOKS.findIndex((b) => b.slug === slug);
  if (idx === -1) return null;
  const book = BIBLE_BOOKS[idx];
  const next = chapter + delta;
  if (next >= 1 && next <= book.chapters) return { slug, chapter: next };
  const neighbour = BIBLE_BOOKS[idx + delta];
  if (!neighbour) return null;
  return { slug: neighbour.slug, chapter: delta === 1 ? 1 : neighbour.chapters };
}
