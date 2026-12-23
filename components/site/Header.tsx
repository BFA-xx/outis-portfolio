"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/lib/data";
import { PillTabs } from "../ui/PillTabs";
import { ThemeToggle } from "../ui/ThemeToggle";
import { ContactMenu } from "../ui/ContactMenu";

// Which section sits across the middle of the screen, or null above them all.
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const mid = window.innerHeight * 0.45;
      let current: string | null = null;
      for (const { id } of navItems) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= mid) current = id;
      }
      setActive(current);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(read); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); };
  }, [enabled]);
  return enabled ? active : null;
}

export function Header() {
  const home = usePathname() === "/";
  const active = useActiveSection(home);
  const items = navItems.map((n) => ({ ...n, href: home ? `#${n.id}` : `/#${n.id}` }));

  return (
    <>
      <a href="#main" className="btn btn-slime fixed left-4 top-3 z-[60] -translate-y-24 focus:translate-y-0">Skip to content</a>
      <header className="sticky top-0 z-40">
        <div aria-hidden className="scrim pointer-events-none absolute inset-x-0 top-0 -z-10 h-24" />
        <div className="shell flex h-20 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/portrait.png" alt="" width={32} height={32} className="size-8 [image-rendering:pixelated]" />
            Outis
          </Link>
          <nav aria-label="Sections" className="hidden lg:block">
            <PillTabs items={items} active={active} label="Sections" />
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <ContactMenu label="Say hey" className="btn h-10 bg-ink px-5 text-sm text-bg" />
          </div>
        </div>
      </header>
      {/* On phones the same tabs sit in thumb reach. */}
      {home && (
        <nav aria-label="Sections" className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 lg:hidden">
          <PillTabs items={items.map((n) => ("short" in n ? { ...n, label: n.short } : n))} active={active} label="Sections" dense className="raised max-w-full bg-surface" />
        </nav>
      )}
    </>
  );
}
