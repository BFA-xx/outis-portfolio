"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { shippingLog, stack } from "@/lib/data";
import { glide } from "@/lib/motion";

const FIRST = 6;

export function Log() {
  const [all, setAll] = useState(false);
  const rows = all ? shippingLog : shippingLog.slice(0, FIRST);

  return (
    <section id="log" className="shell py-20 lg:py-28">
      <h2 className="title">Shipping log</h2>
      <div>
        <ol className="mt-10 border-t border-line lg:mt-14">
          <AnimatePresence initial={false}>
            {rows.map((e, i) => (
              <motion.li
                key={e.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ ...glide, delay: all && i >= FIRST ? (i - FIRST) * 0.04 : 0 }}
                className="overflow-hidden"
              >
                <div className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[6rem_minmax(0,1fr)] lg:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1.6fr)]">
                  <span className="pt-0.5 text-sm text-ink-3">{e.when !== rows[i - 1]?.when ? e.when : <span className="sr-only">{e.when}</span>}</span>
                  <h3 className="text-lg font-semibold tracking-tight">{e.slug ? <Link className="link" href={`/work/${e.slug}`}>{e.title}</Link> : e.title}</h3>
                  <p className="leading-relaxed text-ink-2 sm:col-start-2 lg:col-start-3">{e.detail}</p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
        <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)} className="btn btn-quiet mt-8">{all ? "Show less" : "Go further back"}</button>
      </div>
    </section>
  );
}

export function Stack() {
  return (
    <section className="shell pt-24 lg:pt-36">
      <h2 className="title">What I build with</h2>
      <dl className="mt-10 border-t border-line lg:mt-14">
        {stack.map((g) => (
          <div key={g.label} className="grid gap-x-8 gap-y-2 border-b border-line py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3.2fr)]">
            <dt className="text-ink-3">{g.label}</dt>
            <dd className="text-lg leading-relaxed">{g.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
