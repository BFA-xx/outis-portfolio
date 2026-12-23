"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useStill } from "@/lib/useStill";

// Holds the exact shape of the picture while it loads, then hands over in the
// same place: the picture sharpens as the skeleton lets go.
export function SkeletonImage({ src, alt, sizes, preload = false, className = "" }: { src: string; alt: string; sizes: string; preload?: boolean; className?: string }) {
  const [ready, setReady] = useState(false);
  const still = useStill();

  return (
    <div className={`px-corners relative aspect-[16/10] w-full overflow-hidden bg-sunken after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_var(--line)] ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        draggable={false}
        onLoad={() => setReady(true)}
        onError={() => setReady(true)}
        className={`object-cover object-top transition-[filter,scale] duration-700 ease-out ${ready || still ? "" : "scale-[1.04] blur-md"}`}
      />
      <AnimatePresence initial={false}>
        {!ready && <motion.span key="skel" aria-hidden exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.45 }} className="skel absolute inset-0" />}
      </AnimatePresence>
    </div>
  );
}
