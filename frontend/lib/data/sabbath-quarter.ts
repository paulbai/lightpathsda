// lib/data/sabbath-quarter.ts — the CURRENT Adult Sabbath School quarter.
//
// Sourced from the open Adventech Sabbath School API (the same backend the
// official apps and absg.sspmadventist.org use):
//   https://sabbath-school.adventech.io/api/v2/en/quarterlies/2026-03/index.json
// An Easy Reading edition exists for this quarter (id 2026-03-er).
// Refresh each quarter by re-running the fetch against the API.

export interface QuarterLesson {
  week: number;
  title: string;
  start: string; // ISO date
  end: string; // ISO date
}

export const CURRENT_QUARTER = {
  id: "2026-03",
  easyReadingId: "2026-03-er",
  title: "First and Second Corinthians",
  humanDate: "July · August · September 2026",
  guideUrl: "https://absg.sspmadventist.org/study/easy-reading",
  lessons: [
    { week: 1, title: "Paul’s Ministry in Corinth", start: "2026-06-27", end: "2026-07-03" },
    { week: 2, title: "The Message of the Cross", start: "2026-07-04", end: "2026-07-10" },
    { week: 3, title: "Unity in Christ", start: "2026-07-11", end: "2026-07-17" },
    { week: 4, title: "Sin in the Church", start: "2026-07-18", end: "2026-07-24" },
    { week: 5, title: "All to the Glory of God", start: "2026-07-25", end: "2026-07-31" },
    { week: 6, title: "Spiritual Gifts", start: "2026-08-01", end: "2026-08-07" },
    { week: 7, title: "A Portrait of Love", start: "2026-08-08", end: "2026-08-14" },
    { week: 8, title: "The Power of Christ’s Resurrection", start: "2026-08-15", end: "2026-08-21" },
    { week: 9, title: "Love-driven Ministry", start: "2026-08-22", end: "2026-08-28" },
    { week: 10, title: "Authentic Christian Ministry", start: "2026-08-29", end: "2026-09-04" },
    { week: 11, title: "Stewardship and Mission", start: "2026-09-05", end: "2026-09-11" },
    { week: 12, title: "Dealing With False Teachers", start: "2026-09-12", end: "2026-09-18" },
    { week: 13, title: "Grace, Love, and Fellowship", start: "2026-09-19", end: "2026-09-25" },
  ] as QuarterLesson[],
};

/** The lesson whose date range contains `date` (or the nearest upcoming one). */
export function currentLesson(date: Date): QuarterLesson | null {
  const iso = date.toISOString().slice(0, 10);
  for (const lesson of CURRENT_QUARTER.lessons) {
    if (iso >= lesson.start && iso <= lesson.end) return lesson;
  }
  return CURRENT_QUARTER.lessons.find((l) => l.start > iso) ?? null;
}
