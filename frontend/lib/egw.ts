// lib/egw.ts — Ellen G. White in-app texts (public domain, Project Gutenberg).
// Chapters are static JSON under /public/library/egw/<slug>/<n>.json, fetched
// on demand (~10–60KB) and cached by the service worker for offline reading.
import { EGW_TEXTS, type EgwBookText } from "@/lib/data/egw-manifest";

export interface EgwChapter {
  n: number;
  title: string;
  paragraphs: string[];
}

const cache = new Map<string, EgwChapter>();

export function getEgwBook(slug: string): EgwBookText | undefined {
  return EGW_TEXTS.find((b) => b.slug === slug);
}

export function hasInAppText(title: string): EgwBookText | undefined {
  return EGW_TEXTS.find((b) => b.title.toLowerCase() === title.toLowerCase());
}

export async function loadEgwChapter(slug: string, n: number): Promise<EgwChapter> {
  const key = `${slug}:${n}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const res = await fetch(`/library/egw/${slug}/${n}.json`);
  if (!res.ok) throw new Error(`Failed to load chapter ${n}`);
  const chapter = (await res.json()) as EgwChapter;
  cache.set(key, chapter);
  return chapter;
}

// -- Reading position (device-local) ----------------------------------------
const LAST_KEY = "lp_egw_last";

export interface EgwPosition {
  slug: string;
  title: string;
  chapter: number;
}

export function readEgwPosition(): EgwPosition | null {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    return raw ? (JSON.parse(raw) as EgwPosition) : null;
  } catch {
    return null;
  }
}

export function saveEgwPosition(position: EgwPosition): void {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify(position));
  } catch {
    /* storage blocked */
  }
}
