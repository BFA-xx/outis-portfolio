import { ArrowDown, ArrowRight } from "lucide-react";
import { identity } from "@/lib/data";
import { Magnetic } from "../ui/Magnetic";
import { Clock } from "../site/Clock";
import { PixelPortrait } from "../site/PixelPortrait";

export function Hero() {
  return (
    <div className="overflow-x-clip">
      <section className="shell grid min-h-[calc(100svh-5rem)] content-center items-center gap-x-16 gap-y-[clamp(1rem,3svh,2rem)] pb-24 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)] lg:pb-14">
      <div className="order-2 lg:order-1">
        <h1 className="text-[clamp(2.2rem,11.4vw,5rem)] font-semibold leading-[1.02] tracking-[-0.045em] lg:text-[min(5.7vw,7.25rem,13svh)]">
          <span className="block whitespace-nowrap">Hey, I’m Outis.</span>
          <span className="whitespace-nowrap">Greek for </span>
          <span className="px-corners inline-block bg-slime px-[0.16em] pb-[0.1em] font-pixel font-normal leading-[0.95] tracking-normal text-slime-ink">nobody</span>
        </h1>
        <p className="mt-[clamp(1rem,3svh,1.75rem)] max-w-[52ch] leading-relaxed text-ink-2 sm:text-lg lg:text-xl lg:leading-relaxed">{identity.intro}</p>
        <div className="mt-[clamp(1.25rem,4svh,2.25rem)] flex flex-wrap items-center gap-3">
          <Magnetic className="bg-slime text-slime-ink">
            <a href="#start" className="btn max-[374px]:px-4">Start a project <ArrowRight size={17} /></a>
          </Magnetic>
          <a href="#work" className="btn btn-quiet max-[374px]:px-4">See the work <ArrowDown size={16} /></a>
        </div>
        <p className="mt-[clamp(1rem,4svh,2.25rem)] flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.9375rem] text-ink-2 max-lg:[@media(max-height:43rem)]:hidden">
          <span className="flex items-center gap-2.5"><span aria-hidden className="pulse size-2 rounded-full bg-slime" />{identity.slots} client slots open</span>
          <span className="flex items-center gap-1.5"><Clock /> where I am</span>
        </p>
      </div>
      <div data-field-focus className="order-1 w-[clamp(6.5rem,calc(100svh-35rem),min(58vw,20rem))] lg:order-2 lg:w-[min(100%,calc(100svh-10rem))] lg:justify-self-end">
        <PixelPortrait alt="Pixel art of a green hoodie and a VR visor with nobody inside." />
      </div>
      </section>
    </div>
  );
}
