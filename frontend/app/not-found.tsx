import Link from "next/link";

import { Icon } from "@/components/ui/Icon";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-gold/15 text-brand-amber shadow-soft">
        <Icon name="lamp" size={32} />
      </span>
      <h1 className="font-display text-2xl text-brand-navy">Page not found</h1>
      <p className="mt-2 text-sm text-brand-slate">
        We couldn&apos;t find what you were looking for.
      </p>
      <Link href="/chat" className="btn-gold mt-6 rounded-2xl px-5 py-3 font-semibold">
        Back to study
      </Link>
    </div>
  );
}
