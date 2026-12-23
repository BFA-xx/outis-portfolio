"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { Plus } from "lucide-react";
import { notes } from "@/lib/data";
import { glide } from "@/lib/motion";

export function Notes() {
  const [open, setOpen] = useState<string | null>(notes[0].id);
  const still = useStill();

  return (
    <section id="notes" className="shell py-20 lg:py-28">
      <h2 className="title">How I work</h2>
      <ul className="mt-10 border-t border-line lg:mt-14">
        {notes.map((n) => {
          const on = open === n.id;
          return (
            <li key={n.id} className="border-b border-line">
              <h3>
                <button type="button" aria-expanded={on} aria-controls={`note-${n.id}`} onClick={() => setOpen(on ? null : n.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1.5 py-6 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                  <span className="text-xl font-semibold tracking-tight lg:text-2xl">{n.title}</span>
                  <span className="row-start-2 text-ink-2 lg:row-start-auto">{n.excerpt}</span>
                  <motion.span aria-hidden initial={false} animate={{ rotate: on ? 135 : 0 }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 16 }} className={`grid size-10 place-items-center rounded-full transition-colors ${on ? "bg-slime text-slime-ink" : "bg-sunken text-ink-2"}`}>
                    <Plus size={18} />
                  </motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div id={`note-${n.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={still ? { duration: 0 } : { ...glide, opacity: { duration: 0.2 } }} className="overflow-hidden">
                    <div className="grid gap-x-12 gap-y-4 pb-10 pt-1 leading-relaxed text-ink-2 lg:grid-cols-3 lg:pr-16">
                      {n.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
