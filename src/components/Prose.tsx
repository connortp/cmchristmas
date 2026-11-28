import Link from "next/link";
import { TreeIcon } from "./ListView";

export default function Prose({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="hero-bg text-cream">
        <div className="mx-auto max-w-3xl px-5 py-6">
          <Link href="/" className="flex items-center gap-2 font-display text-lg">
            <TreeIcon className="h-5 w-5 text-gold" /> cmchristmas
          </Link>
          <h1 className="mt-10 pb-6 font-display text-4xl">{title}</h1>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 px-5 py-10 leading-relaxed text-ink [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-pine-900 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6">
        {children}
        <p className="pt-8 text-sm text-muted">Last updated November 28, 2026.</p>
      </main>
    </div>
  );
}
