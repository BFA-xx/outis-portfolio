"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { Check, Copy, Plus } from "lucide-react";
import { clientTypes, deadlines, email, identity, services, telegramUser } from "@/lib/data";
import { snap } from "@/lib/motion";
import { HoldButton } from "../ui/HoldButton";
import { PillTabs } from "../ui/PillTabs";
import { ripple } from "../site/Field";

const list = new Intl.ListFormat("en", { type: "conjunction" });
const channels = [{ id: "telegram", label: "Telegram" }, { id: "email", label: "Email" }] as const;
type Channel = (typeof channels)[number]["id"];

function compose(picks: string[], client: string | null, when: string | null, note: string) {
  const asks = services.filter((s) => picks.includes(s.id)).map((s) => s.ask);
  const who = clientTypes.find((c) => c.id === client)?.ask;
  const by = deadlines.find((d) => d.id === when)?.ask;
  const lead = asks.length ? `Hey Outis, I need ${list.format(asks)}${who ? ` for ${who}` : ""}.` : `Hey Outis, I'm working on ${who ?? "something"}.`;
  return [[lead, by].filter(Boolean).join(" "), note.trim()].filter(Boolean).join("\n\n");
}

// Services, clients and contact used to be three separate walls of cards.
// Here they're one thing: pick what you need and it writes the message.
export function Start() {
  const [picks, setPicks] = useState<string[]>([]);
  const [client, setClient] = useState<string | null>(null);
  const [when, setWhen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [via, setVia] = useState<Channel>("telegram");
  const [copied, setCopied] = useState(false);
  const still = useStill();

  const ready = picks.length > 0 || note.trim().length > 0;
  const message = useMemo(() => compose(picks, client, when, note), [picks, client, when, note]);
  const app = via === "telegram" ? "Telegram" : "your email app";
  const link = via === "telegram"
    ? `https://t.me/${telegramUser}?text=${encodeURIComponent(message)}`
    : `mailto:${email}?subject=${encodeURIComponent("New project")}&body=${encodeURIComponent(message)}`;

  const send = () => {
    ripple(window.innerWidth * 0.75, window.innerHeight * 0.5);
    if (via === "email") { window.location.href = link; return; }
    const tab = window.open(link, "_blank");
    if (tab) tab.opener = null;
    else window.location.href = link;
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked: the text is still selectable */ }
  };

  const tap = still ? undefined : { scaleX: 1.02, scaleY: 0.94 };

  return (
    <section id="start" className="screen bg-sunken/85 py-20 lg:pb-12">
      <div className="shell">
        <div className="grid items-end gap-x-16 gap-y-4 lg:grid-cols-2">
        <h2 className="title">What do you need built?</h2>
        <p className="max-w-[56ch] leading-relaxed text-ink-2 lg:justify-self-end">
          Pick what fits and it writes the message for you. If it runs on the web or touches a chain and it isn’t listed, put it in the notes.
        </p>
        </div>

        <div className="mt-[clamp(1.5rem,4svh,2.5rem)] grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
          <div className="space-y-[clamp(1.5rem,3.2svh,2.25rem)]">
            <div role="group" aria-label="What you need" className="grid grid-cols-2 gap-2 xl:grid-cols-3">
              {services.map((s) => {
                const on = picks.includes(s.id);
                return (
                  <motion.button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    whileTap={tap}
                    transition={{ type: "spring", stiffness: 520, damping: 17 }}
                    onClick={() => setPicks((v) => (on ? v.filter((x) => x !== s.id) : [...v, s.id]))}
                    className={`flex items-start justify-between gap-2 rounded-2xl px-4 py-3 text-left transition-colors duration-200 ${on ? "bg-slime text-slime-ink" : "bg-surface hover:shadow-[inset_0_0_0_1px_var(--ink-3)]"}`}
                  >
                    <span>
                      <span className="block font-semibold tracking-tight">{s.title}</span>
                      <span className={`mt-0.5 block text-sm leading-snug max-sm:hidden xl:[@media(max-height:52rem)]:hidden ${on ? "" : "text-ink-2"}`}>{s.blurb}</span>
                    </span>
                    <span aria-hidden className="mt-0.5 shrink-0">{on ? <Check size={18} strokeWidth={2.6} /> : <Plus size={18} className="text-ink-3" />}</span>
                  </motion.button>
                );
              })}
            </div>

            <fieldset>
              <legend className="font-semibold tracking-tight">Who is it for?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {clientTypes.map((c) => {
                  const on = client === c.id;
                  return (
                    <motion.button
                      key={c.id}
                      type="button"
                      aria-pressed={on}
                      whileTap={still ? undefined : { scaleX: 1.08, scaleY: 0.84 }}
                      transition={{ type: "spring", stiffness: 600, damping: 16 }}
                      onClick={() => setClient(on ? null : c.id)}
                      className={`h-10 rounded-full px-4 text-sm font-medium transition-colors duration-200 ${on ? "bg-slime text-slime-ink" : "bg-surface text-ink-2 hover:text-ink"}`}
                    >
                      {c.title}
                    </motion.button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-x-8 gap-y-8 xl:grid-cols-[auto_minmax(0,1fr)]">
            <div>
              <p className="font-semibold tracking-tight">When does it need to be live?</p>
              <PillTabs items={deadlines} active={when} onSelect={setWhen} label="Deadline" className="mt-3 w-fit max-w-full bg-surface" />
            </div>

            <label className="block">
              <span className="font-semibold tracking-tight">Anything else?</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={1}
                maxLength={800}
                placeholder="Links, chain, budget, what you've already got"
                className="mt-3 block min-h-12 w-full resize-y rounded-3xl bg-surface px-5 py-3 leading-normal [field-sizing:content] outline-none placeholder:text-ink-3 focus-visible:shadow-[inset_0_0_0_2px_var(--violet)]"
              />
            </label>
            </div>
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <motion.div layout={still ? false : "size"} transition={snap} className="relative rounded-3xl rounded-br-md bg-surface p-5 pr-14">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p key={ready ? "msg" : "empty"} layout={still ? false : "position"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`min-h-[4.5rem] whitespace-pre-wrap break-words leading-relaxed ${ready ? "" : "text-ink-3"}`}>
                  {ready ? message : "Hey Outis, I need…"}
                </motion.p>
              </AnimatePresence>
              {ready && (
                <button type="button" onClick={copy} aria-label={copied ? "Copied" : "Copy the message"} className="icon-btn absolute right-2.5 top-2.5">
                  {copied ? <Check size={16} /> : <Copy size={15} />}
                </button>
              )}
            </motion.div>

            <div className="mt-5 flex items-center justify-between gap-4">
              <span className="text-sm text-ink-2">Send it by</span>
              <PillTabs items={channels} active={via} onSelect={(id) => setVia(id as Channel)} label="Send by" tone="ink" className="bg-surface" />
            </div>
            <div className="mt-4">
              <HoldButton idle={ready ? "Hold to send" : "Pick something first"} armed="Now let go" done={`Opening ${app}`} disabled={!ready} onConfirm={send} />
            </div>
            <p id="hold-hint" className="mt-4 text-sm leading-relaxed text-ink-2">
              This opens {app} with the message written. Nothing goes out until you press send there.
            </p>

            <dl className="mt-[clamp(1.25rem,3svh,2rem)] grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 text-sm">
              <div><dt className="text-ink-3">Open slots</dt><dd className="mt-1 font-semibold">{identity.slots} new projects</dd></div>
              <div><dt className="text-ink-3">Average reply</dt><dd className="mt-1 font-semibold">{identity.replyTime}</dd></div>
              <div><dt className="text-ink-3">Typical delivery</dt><dd className="mt-1 font-semibold">{identity.delivery}</dd></div>
              <div><dt className="text-ink-3">Starting price</dt><dd className="mt-1 font-semibold">{identity.startingPrice}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
