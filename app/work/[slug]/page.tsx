import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { Magnetic } from "@/components/ui/Magnetic";
import { SkeletonImage } from "@/components/ui/SkeletonImage";
import { getProject, prettyUrl, projects, xLink } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  // A drawn card if there is one, the plain screenshot if not.
  const card = existsSync(join(process.cwd(), "public/og", `${p.slug}.jpg`));
  const image = card ? { url: `/og/${p.slug}.jpg`, width: 1200, height: 630, alt: `${p.name}. ${p.tagline}` } : { url: p.image, width: 1440, height: 900, alt: p.imageAlt };
  return {
    title: p.name,
    description: p.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.name} · Outis`, description: p.tagline, type: "article", url: `/work/${p.slug}`, siteName: "Outis", images: [image] },
    twitter: { card: "summary_large_image", title: `${p.name} · Outis`, description: p.tagline, creator: xLink.handle, site: xLink.handle, images: [image] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];

  return (
    <article className="shell pt-6">
      <Link href="/#work" className="inline-flex items-center gap-2 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={15} /> All work</Link>

      <header className="mt-10 grid items-end gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <h1 className="text-[clamp(2.5rem,1.4rem+4.4vw,5rem)] font-semibold leading-none tracking-[-0.045em]">{p.name}</h1>
          <p className="mt-5 max-w-[34ch] text-xl leading-snug text-ink-2 lg:text-2xl">{p.tagline}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:justify-end">
          {p.access ? (
            <span className="flex items-center gap-2 text-ink-2"><Lock size={15} /> {p.access}</span>
          ) : (
            <>
              <span className="text-sm text-ink-3">{prettyUrl(p.liveUrl)}</span>
              <Magnetic className="bg-slime text-slime-ink">
                <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn">{p.liveLabel ?? "Open it"} <ArrowUpRight size={17} /></a>
              </Magnetic>
            </>
          )}
        </div>
      </header>

      <div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SkeletonImage src={p.image} alt={p.imageAlt} sizes="(min-width: 1024px) 62vw, 100vw" preload />
        <dl className="flex flex-col border-t border-line">
          {[{ label: "Shipped", value: p.shipped }, ...p.facts].map((f) => (
            <div key={f.label} className="flex flex-1 flex-col justify-center border-b border-line py-4"><dt className="text-sm text-ink-3">{f.label}</dt><dd className="mt-1 text-lg font-semibold leading-snug lg:text-xl">{f.value}</dd></div>
          ))}
        </dl>
      </div>

      <div className="mt-16 grid gap-x-16 gap-y-14 lg:mt-24 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-14">
          <p className="text-xl leading-relaxed lg:text-2xl lg:leading-relaxed">{p.summary}</p>
          <div className="grid gap-x-12 gap-y-14 xl:grid-cols-2">
            <Part title="The problem">{p.problem}</Part>
            <Part title="What I did about it">{p.solution}</Part>
          </div>
          <section>
            <h2 className="text-lg font-semibold tracking-tight">What it does</h2>
            <ul className="mt-4 border-t border-line">
              {p.capabilities.map((c) => <li key={c} className="border-b border-line py-4 leading-relaxed text-ink-2">{c}</li>)}
            </ul>
          </section>
          <div className={`grid gap-x-12 gap-y-14 ${p.why ? "xl:grid-cols-2" : ""}`}>
            <Part title="Under the hood">{p.engineering}</Part>
            {p.why && <Part title="Why I built it">{p.why}</Part>}
          </div>
        </div>
        <aside className="space-y-10 lg:sticky lg:top-28 lg:self-start">
          <div>
            <h2 className="text-sm text-ink-3">Built with</h2>
            <p className="mt-2 leading-relaxed">{p.stack.join(", ")}</p>
          </div>
          {p.note && <p className="text-sm leading-relaxed text-ink-3">{p.note}</p>}
          <div className="rounded-3xl bg-sunken p-6">
            <p className="text-lg font-semibold tracking-tight">Need something like this?</p>
            <p className="mt-2 leading-relaxed text-ink-2">Tell me what you’re launching and when. You’ll get a straight answer on scope, timing and cost.</p>
            <Link href="/#start" className="btn btn-slime mt-5">Start a project <ArrowRight size={17} /></Link>
          </div>
        </aside>
      </div>

      <Link href={`/work/${next.slug}`} className="group mt-24 flex items-center justify-between gap-6 border-t border-line pt-10">
        <span>
          <span className="text-ink-3">Next up</span>
          <span className="title mt-2 block">{next.name}</span>
        </span>
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-sunken transition duration-300 group-hover:translate-x-1.5 group-hover:bg-slime group-hover:text-slime-ink"><ArrowRight size={22} /></span>
      </Link>
    </article>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <p className="mt-3 leading-relaxed text-ink-2">{children}</p>
    </section>
  );
}
