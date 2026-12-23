import { identity, xLink } from "@/lib/data";
import { ContactMenu } from "../ui/ContactMenu";

export function Footer() {
  return (
    <footer className="shell pb-28 pt-24 lg:pb-12 lg:pt-32">
      <div className="flex flex-col gap-8 border-t border-line pt-12 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-ink-2">I’m on X most days. The handle is new.</p>
          <a href={xLink.url} target="_blank" rel="noopener noreferrer" className="link mt-3 inline-block font-pixel text-[clamp(2.5rem,11vw,7.5rem)] leading-[0.95]">
            {xLink.handle}
          </a>
        </div>
        <ContactMenu label="Other ways to reach me" className="btn btn-quiet" />
      </div>
      <div className="mt-14 flex flex-wrap justify-between gap-x-8 gap-y-2 text-sm text-ink-3">
        <p>© {new Date().getFullYear()} {identity.name}</p>
        <p>Replies {identity.replyTime.toLowerCase()}, GMT+{identity.utcOffset}</p>
      </div>
    </footer>
  );
}
