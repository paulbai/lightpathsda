"use client";
// components/sabbath-school/ExportBar.tsx — copy + save-to-device for a package.
import { useState } from "react";

import { Icon } from "@/components/ui/Icon";
import type { LessonPackage } from "@/types/domain";

const DEFAULT_STORE_KEY = "lp_saved_lessons";
const MAX_SAVED = 20; // PRD §5.4.3

function toPlainText(pkg: LessonPackage): string {
  const head = pkg.theme ? `${pkg.title} — ${pkg.theme}` : pkg.title;
  const body = pkg.sections.map((s) => `\n## ${s.heading}\n${s.content}`).join("\n");
  const cites = pkg.citations.length
    ? "\n\n## Sources\n" + pkg.citations.map((c) => `[${c.marker}] ${c.reference}`).join("\n")
    : "";
  return `# ${head}\n${body}${cites}`;
}

export function ExportBar({
  pkg,
  storeKey = DEFAULT_STORE_KEY,
}: {
  pkg: LessonPackage;
  storeKey?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(toPlainText(pkg));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard may be blocked */
    }
  }

  function save() {
    try {
      const raw = localStorage.getItem(storeKey);
      const list: LessonPackage[] = raw ? JSON.parse(raw) : [];
      list.unshift(pkg);
      localStorage.setItem(storeKey, JSON.stringify(list.slice(0, MAX_SAVED)));
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    } catch {
      /* storage may be full/blocked */
    }
  }

  return (
    <div className="no-print flex flex-wrap gap-2">
      <button
        onClick={copy}
        className="btn-soft flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium text-brand-navy"
      >
        <Icon name={copied ? "check" : "scroll"} size={16} />
        {copied ? "Copied" : "Copy"}
      </button>
      <button
        onClick={save}
        className="btn-soft flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium text-brand-navy"
      >
        <Icon name={saved ? "check" : "download"} size={16} />
        {saved ? "Saved to device" : "Save"}
      </button>
      <button
        onClick={() => window.print()}
        className="btn-soft flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium text-brand-navy"
      >
        <Icon name="download" size={16} />
        Print / PDF
      </button>
    </div>
  );
}
