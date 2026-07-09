// lib/bible.ts — Scripture loader. Books are static JSON under
// /public/bible/<edition>/, fetched on demand (~10–200KB each) and cached
// offline by the service worker.
//
// Editions are PUBLIC DOMAIN only: KJV and the World English Bible (modern
// English). NKJV is copyrighted (Thomas Nelson) and can only be added via the
// licensed API.Bible integration (BIBLE_ID_NKJV is already reserved in the
// architecture) once terms are confirmed — never bundled as static text.
import { BIBLE_BOOKS, type BibleBook } from "@/lib/data/bible-manifest";

export type Translation = "kjv" | "web";

export const TRANSLATIONS: Record<
  Translation,
  { label: string; name: string; tagline: string }
> = {
  kjv: { label: "KJV", name: "King James Version", tagline: "The classic text" },
  web: { label: "WEB", name: "World English Bible", tagline: "Modern English" },
};

const TRANSLATION_KEY = "lp_bible_translation";

export function getTranslation(): Translation {
  try {
    const t = localStorage.getItem(TRANSLATION_KEY);
    return t === "web" ? "web" : "kjv";
  } catch {
    return "kjv";
  }
}

export function setTranslation(t: Translation): void {
  try {
    localStorage.setItem(TRANSLATION_KEY, t);
  } catch {
    /* storage blocked */
  }
}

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

export async function loadBook(
  slug: string,
  translation: Translation = "kjv",
): Promise<BibleChapter[]> {
  const key = `${translation}:${slug}`;
  const cached = bookCache.get(key);
  if (cached) return cached;

  const book = getBook(slug);
  if (!book) throw new Error(`Unknown book: ${slug}`);

  const res = await fetch(`/bible/${translation}/${book.file}`);
  if (!res.ok) throw new Error(`Failed to load ${book.name}`);
  const raw = (await res.json()) as {
    chapters: { chapter: string; verses: { verse: string; text: string }[] }[];
  };

  const chapters: BibleChapter[] = raw.chapters.map((c) => ({
    chapter: Number(c.chapter),
    verses: c.verses.map((v) => ({ v: Number(v.verse), text: v.text })),
  }));
  bookCache.set(key, chapters);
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
