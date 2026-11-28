import Link from "next/link";
import { TreeIcon } from "@/components/ListView";
import UnsubscribeButton from "./UnsubscribeButton";

export const metadata = { title: "Unsubscribe · C&M Christmas List", robots: { index: false } };

// Confirm with a button (not on page load) so email link scanners can't unsubscribe people by accident.
export default async function Unsubscribe({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  return (
    <div className="hero-bg flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-paper p-8 shadow-2xl">
        <Link href="/" className="flex items-center gap-2 font-display text-pine-900">
          <TreeIcon className="h-5 w-5 text-gold" /> cmchristmas
        </Link>
        <UnsubscribeButton token={t ?? ""} />
      </div>
    </div>
  );
}
