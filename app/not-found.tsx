import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Nobody’s here" };

export default function NotFound() {
  return (
    <section className="shell flex min-h-[60svh] flex-col items-start justify-center gap-6">
      <h1 className="title">Nobody’s here.</h1>
      <p className="max-w-[44ch] leading-relaxed text-ink-2">For once that isn’t me. This page doesn’t exist, or it moved.</p>
      <Link href="/" className="btn btn-slime">Back to the start</Link>
    </section>
  );
}
