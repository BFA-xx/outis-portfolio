import { ArrowDown, ArrowRight } from "lucide-react";
import { identity } from "@/lib/data";
import { Magnetic } from "../ui/Magnetic";
import { Clock } from "../site/Clock";
import { PixelPortrait } from "../site/PixelPortrait";

export function Hero() {
  return (
    <div className="overflow-x-clip">
      <section className="shell grid items-center gap-x-14 gap-y-8 pb-16 pt-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:pb-24 lg:pt-14">
      <div className="order-2 lg:order-1">
        <h1 className="text-[clamp(2.4rem,11.4vw,5rem)] font-semibold leading-[1.02] tracking-[-0.045em] lg:text-[clamp(3.6rem,6vw,5.25rem)]">
          <span className="block whitespace-nowrap">Hey, I’m Outis.</span>
          <span className="whitespace-nowrap">Greek for </span>
          <span className="px-corners inline-block bg-slime px-[0.16em] pb-[0.1em] font-pixel font-normal leading-[0.95] tracking-normal text-slime-ink">nobody</span>
        </h1>
        <p className="mt-7 max-w-[54ch] text-lg leading-relaxed text-ink-2">{identity.intro}</p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Magnetic className="bg-slime text-slime-ink">
            <a href="#start" className="btn">Start a project <ArrowRight size={17} /></a>
          </Magnetic>
          <a href="#work" className="btn btn-quiet">See the work <ArrowDown size={16} /></a>
        </div>
        <p className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] text-ink-2">
          <span className="flex items-center gap-2.5"><span aria-hidden className="pulse size-2 rounded-full bg-slime" />{identity.slots} client slots open</span>
          <span className="flex items-center gap-1.5"><Clock /> where I am</span>
        </p>
      </div>
      <div className="order-1 w-[58vw] max-w-[270px] lg:order-2 lg:w-full lg:max-w-[500px] lg:justify-self-end">
        <PixelPortrait alt="Pixel art of a green hoodie and a VR visor with nobody inside." />
      </div>
      </section>
    </div>
  );
}
