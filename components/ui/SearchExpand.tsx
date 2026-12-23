"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { Search, X } from "lucide-react";
import { glide } from "@/lib/motion";

// An icon until you need it. Click it or press "/" and the field grows out of
// the icon; leave it empty and it folds back up.
export function SearchExpand({
  value,
  onChange,
  onOpenChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  onOpenChange?: (open: boolean) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const still = useStill();

  const set = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
    if (next) requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
  };

  const expand = useRef(set);
  useEffect(() => { expand.current = set; });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || el.closest("input, textarea, [contenteditable]")) return;
      e.preventDefault();
      input.current?.closest("section")?.scrollIntoView({ block: "start" });
      expand.current(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = () => { onChange(""); set(false); button.current?.focus({ preventScroll: true }); };

  return (
    <motion.div
      initial={false}
      animate={{ width: open ? "16.5rem" : "3rem" }}
      transition={still ? { duration: 0 } : glide}
      className="relative flex h-12 max-w-full shrink-0 items-center overflow-hidden rounded-full bg-sunken focus-within:shadow-[inset_0_0_0_2px_var(--violet)]"
    >
      <button
        ref={button}
        type="button"
        aria-label="Search projects"
        aria-expanded={open}
        onClick={() => (open ? input.current?.focus() : set(true))}
        className="grid size-12 shrink-0 place-items-center rounded-full text-ink-2 outline-none hover:text-ink"
      >
        <Search size={17} />
      </button>
      <input
        ref={input}
        type="text"
        role="searchbox"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => { if (!value) set(false); }}
        onKeyDown={(e) => { if (e.key === "Escape") close(); }}
        className="h-full min-w-0 flex-1 bg-transparent pr-1 text-base outline-none placeholder:text-ink-3 sm:text-sm"
      />
      <motion.button
        type="button"
        aria-label="Clear search"
        tabIndex={open && value ? 0 : -1}
        initial={false}
        animate={{ scale: open && value ? 1 : 0, rotate: open && value ? 0 : -90 }}
        transition={still ? { duration: 0 } : glide}
        onClick={close}
        className="mr-1.5 grid size-9 shrink-0 place-items-center rounded-full text-ink-2 hover:text-ink"
      >
        <X size={15} />
      </motion.button>
    </motion.div>
  );
}
