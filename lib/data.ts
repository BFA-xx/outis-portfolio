// Everything the site says lives here. Edit this file and the page follows.

// ── WHO ──────────────────────────────────────────────────────────────────────

export const identity = {
  name: "Outis",
  url: "https://www.realoutis.com",
  intro:
    "I build the software crypto projects launch on: launch sites, dashboards, claim and staking portals, Telegram and Discord bots. One engineer, usually days rather than months.",
  slots: 2,
  startingPrice: "From $500 USD",
  replyTime: "Under 12 hours",
  delivery: "3 to 14 days",
  /** Hours ahead of UTC. Drives the live clock. */
  utcOffset: 1,
};

export interface SocialLink {
  kind: "x" | "telegram" | "discord" | "mail";
  label: string;
  handle: string;
  /** Leave out to make the row copy the handle instead of opening a link. */
  url?: string;
}

export const socials: SocialLink[] = [
  { kind: "x", label: "X", handle: "@heyoutis", url: "https://x.com/heyoutis" },
  { kind: "telegram", label: "Telegram", handle: "@realoutis", url: "https://t.me/realoutis" },
  { kind: "discord", label: "Discord", handle: "Outis__" },
  { kind: "mail", label: "Email", handle: "theonlyrealoutis@gmail.com" },
];

export const xLink = socials[0];
export const telegramUser = "realoutis";
export const email = "theonlyrealoutis@gmail.com";

// ── WORK ─────────────────────────────────────────────────────────────────────
// Add a project: drop a 1440x900 image in /public/work, add an object here.
// It shows up in the rail, the status board, the sitemap and gets its own page
// at /work/<slug>.

export type ProjectKind = "onchain" | "community" | "games";

export const projectKinds: { id: ProjectKind; label: string }[] = [
  { id: "onchain", label: "Onchain tools" },
  { id: "community", label: "Community" },
  { id: "games", label: "Games" },
];

export interface Fact {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  name: string;
  kind: ProjectKind;
  category: string;
  /** When it first shipped, for display. */
  shipped: string;
  tagline: string;
  summary: string;
  image: string;
  imageAlt: string;
  liveUrl: string;
  /** Label for the button that opens it. */
  liveLabel?: string;
  /** Shown instead of a public link when people can't just walk in. */
  access?: string;
  /** False when there is no URL of its own to ping. */
  pingable: boolean;
  facts: Fact[];
  problem: string;
  solution: string;
  capabilities: string[];
  engineering: string;
  why?: string;
  stack: string[];
  /** Small print that has to travel with the project. */
  note?: string;
}

const squeekNote =
  "Community-built, not an official Squeekchain product. Squeek data comes from Sepolia, a testnet, and nothing in it has monetary value.";

export const projects: Project[] = [
  {
    slug: "mintooor",
    name: "Mintooor",
    kind: "onchain",
    category: "Multichain NFT minting platform",
    shipped: "Jun 2026",
    tagline: "Mint from every wallet, the moment a drop opens.",
    summary:
      "Built for teams and collectors who need to mint reliably when it actually counts. On Solana, Bitcoin, NEAR and 20 EVM chains, paste a contract or a link and the platform reads the drop, works out which wallets are eligible, times the open to the block, and executes, while refusing to spend on any transaction it can’t first prove safe.",
    image: "/work/mintooor.webp",
    imageAlt: "Mintooor home page: Mint from every wallet, the moment a drop opens",
    liveUrl: "https://mint.koslabs.app/",
    pingable: true,
    facts: [
      { label: "Runs on", value: "20 EVM chains, plus Solana, Bitcoin and NEAR" },
      { label: "Used from", value: "Telegram, Mini App and web" },
      { label: "Scale", value: "1,200+ wallets under automation" },
    ],
    problem:
      "Competitive drops are decided in seconds, and a single wrong contract, wrong price or malicious approval costs real money. Doing it by hand loses the drop. Doing it wrong loses the wallet.",
    solution:
      "One paste-and-go flow. The platform finds the right contract, checks every wallet for eligibility, waits for the exact open, and executes across chains. Nothing is signed until a simulation proves it safe. When a sale opens, a stream of pre-signed transactions is already queued across the flip, and a factory contract fits dozens of mints into one transaction.",
    capabilities: [
      "Works across Solana, Bitcoin, NEAR and 20 EVM chains from the same account.",
      "Reads any drop automatically, including standard mints, launchpads, free-then-paid, bonding curves, proof-of-work and timed free lanes it proves by simulation.",
      "Fires a pipelined stream of pre-signed transactions across the sale flip, so the shot is already in the queue when the open lands.",
      "A mint factory contract and EIP-7702 batching put many mints in one transaction and one queue slot.",
      "Briefs every race before it opens and writes an autopsy after, naming exactly why a mint was won or lost.",
      "AI takes and deep research on any drop: what it is, who is behind it, and a MINT / WATCH / SKIP verdict with sources.",
      "A profit ledger marks every mint against live offers, and alerts the holder when one is worth selling.",
      "Mint calendar, allowlist radar, smart-money tracking and a daily recap, all from the chat.",
      "Copy-mints chosen wallets inside the price and spending caps you set.",
      "Lists, sells into bids, flips and sweeps floors from the same system.",
      "Simulates every transaction and blocks malicious approvals, so bad data never reaches the chain.",
    ],
    engineering:
      "A pnpm monorepo: a NestJS API for chain logic, a grammY Telegram bot for the interface, and a Next.js dashboard. viem drives the EVM chains with a resilient multi-RPC fallback; seaport-js powers listings and sweeps. State lives in Postgres and Redis. The whole stack runs 24/7 on a dedicated server, with snipe, copy and reminder rules that survive every restart. Wallet keys are sealed with AWS KMS, an off-box watchdog checks production every two minutes, and Claude powers the drop takes and deep research.",
    why: "It started as a way to mint one drop without fat-fingering a contract address. Every manual step I removed exposed the next one, so it grew into a full engine. It has handled real money on mainnet since day one.",
    stack: ["TypeScript", "NestJS", "Next.js", "grammY", "viem", "seaport-js", "Solidity", "Claude API", "PostgreSQL", "Redis", "AWS EC2", "AWS KMS"],
  },
  {
    slug: "artcheck",
    name: "artcheck",
    kind: "onchain",
    category: "Copied NFT art detector",
    shipped: "Dec 2026",
    tagline: "Is this NFT art copied? Drop it in and find out.",
    summary:
      "A free check for rebranded NFT art. Drop an image, an IPFS link or a whole collection, and artcheck compares it with 166,989 known artworks and names the collection it was lifted from.",
    image: "/work/artcheck.webp",
    imageAlt: "artcheck home page asking: Is this NFT art copied?",
    liveUrl: "https://proofofart.vercel.app/",
    pingable: true,
    facts: [
      { label: "Index", value: "166,989 artworks" },
      { label: "Covers", value: "15 collections so far" },
      { label: "Price", value: "Free" },
    ],
    problem:
      "Copied collections rarely upload the original file. They flip it, tint it or put a border on it, which is enough to get past anyone who isn’t looking at the two side by side.",
    solution:
      "An edit doesn’t hide a copy, because the shape of the picture stays. artcheck compares that shape and returns a grade from 0 to 100: a copy, a heavy derivative, a similar style, or no close match.",
    capabilities: [
      "Takes an image, an IPFS link or a whole collection.",
      "Sees through recolouring, mirroring, added frames, trimming and shrinking.",
      "Names the collection the art was lifted from, not just a score.",
      "Lets anyone suggest a collection to add to the index.",
      "Says plainly what it can’t do yet: heavy crops and traced redraws can still slip past, and a high grade means no close match, not proof of originality.",
    ],
    engineering:
      "A Next.js app in front of an index of known collection art. Matching works on the shape of an image instead of its exact pixels, which is why colour changes, flips and borders don’t throw it off.",
    stack: ["Next.js", "Image matching", "IPFS", "Vercel"],
  },
  {
    slug: "squeek-arcade",
    name: "Squeek Arcade",
    kind: "games",
    category: "Provably fair browser arcade",
    shipped: "Nov 2026",
    tagline: "An underground arcade running on hamster power.",
    summary:
      "Two machines and 10,000 free points a day, no wallet needed. Drop tokens through a 3D pegboard, or race a wheel that speeds up until it stops and cash out first.",
    image: "/work/squeek-arcade.webp",
    imageAlt: "Squeek Arcade lobby with the Squeek Drops and Squeek Run machines",
    liveUrl: "https://squeekarcade.fun/",
    liveLabel: "Play it",
    pingable: true,
    facts: [
      { label: "Games", value: "Squeek Drops and Squeek Run" },
      { label: "Cost", value: "Free, points only" },
      { label: "Fairness", value: "Every round can be checked" },
    ],
    problem:
      "Most pegboard games pick the slot first and steer the ball there. The brief here was that the token had to be a real, physical object, and players still had to be able to prove nobody touched the result.",
    solution:
      "The physics is the result. A fair digest seeds a deterministic rigid-body simulation, the server settles on it, and the browser replays exactly the same fall. Anyone can rerun any round and get the same answer.",
    capabilities: [
      "Drop up to ten tokens at once, and they knock into each other on the way down.",
      "Commit and reveal on every round, with a checker that runs in the browser.",
      "Speed readings from the real Squeekchain wheel add live bonuses to Squeek Run.",
      "Play as a Squeek you hold: ownership is checked on-chain, and nothing is moved or locked.",
      "Achievements, XP and weekly leaderboards.",
    ],
    engineering:
      "One Next.js app. Rapier’s cross-platform deterministic build runs on both server and client, and browser tests hold Chrome and Safari to the same frame hashes Node produces. Balances, stakes and payouts are protected by database constraints, so an application bug can’t pay a round twice.",
    stack: ["Next.js", "Three.js", "Rapier physics", "Prisma", "PostgreSQL", "wagmi", "viem"],
    note: squeekNote,
  },
  {
    slug: "last-district",
    name: "The Last District",
    kind: "games",
    category: "Survival game and 3D runner",
    shipped: "Nov 2026",
    tagline: "The world fell. Your survival begins here.",
    summary:
      "A survival game for Squeek holders. Your Squeeks are survivors: dig shelters, move your people in, and qualify for a supply drop every three days. It also has Ash Run, a 3D highway runner any wallet can play.",
    image: "/work/last-district.webp",
    imageAlt: "The Last District dashboard with the Ash Run banner",
    liveUrl: "https://last-district.vercel.app/",
    liveLabel: "Play it",
    pingable: true,
    facts: [
      { label: "Supply drops", value: "Every 72 hours" },
      { label: "Ash Run", value: "Free with any wallet, no gas" },
      { label: "Input", value: "Keyboard, touch or controller" },
    ],
    problem:
      "A holder game needs prize draws people believe in, and a runner needs scores people can’t fake.",
    solution:
      "Draws use commit and reveal plus a future block hash, and the drop page has a button that re-runs the same code in your browser. Run scores are recomputed on the server and checked against the time since the run started.",
    capabilities: [
      "Shelters led by one survivor, with beds set by its on-chain level.",
      "Drag-and-drop stacking that re-reads ownership on every placement.",
      "Supply drops that open, snapshot and draw on a schedule, with the rules locked once they open.",
      "Ash Run: three lanes, power-ups, and all-time and daily leaderboards.",
      "An admin panel for drops, rewards, partners and players, with every action logged.",
    ],
    engineering:
      "A Next.js and Three.js app on Postgres. Shelter state stays off-chain so playing costs no gas, while ownership and levels are read from the contracts. A unique index stops one survivor from being in two shelters at once.",
    stack: ["Next.js", "Three.js", "Prisma", "PostgreSQL", "wagmi", "viem", "ERC-6551"],
    note: squeekNote,
  },
  {
    slug: "squeek-time-machine",
    name: "Squeek Time Machine",
    kind: "games",
    category: "Walkable 3D archive",
    shipped: "Nov 2026",
    tagline: "Don’t just read Squeekchain’s history. Walk through it.",
    summary:
      "A living underground world where every pillar, block and door is backed by a real record. Walk it as a hamster, then join The Great Dig, a crew game that settles on real rounds.",
    image: "/work/squeek-time-machine.webp",
    imageAlt: "Squeek Time Machine entrance hall with a giant hamster wheel",
    liveUrl: "https://squeek.quest/",
    liveLabel: "Walk in",
    pingable: true,
    facts: [
      { label: "World", value: "A hub, a dig and seven rooms" },
      { label: "Updates", value: "Grows with every settled block" },
      { label: "Input", value: "Keyboard, touch or controller" },
    ],
    problem:
      "A chain’s history is usually a table of hashes. Accurate, and nobody has ever wanted to spend an evening in one.",
    solution:
      "Turn the records into a place. The big wheel in the hub only turns when the real one is measured turning, and every 1,000 settled work breaks through a new chamber in the dig.",
    capabilities: [
      "The Great Dig: a free crew game where players call what the wheel will do in each six-hour shift.",
      "Walk around as your own Squeek, drawn from its on-chain art.",
      "On-chain actions are checked and simulated first, and the server holds no keys.",
      "Visitors can attach memories to specific records, kept apart from the official data.",
      "A full 2D archive for weaker devices and screen readers.",
    ],
    engineering:
      "A Next.js and React Three Fiber world on a NestJS API. The ingestion engine reads the official API and the contract’s logs, removes duplicates, resumes after interruptions and keeps the last good copy during outages.",
    stack: ["Next.js", "React Three Fiber", "NestJS", "Prisma", "PostgreSQL", "viem"],
    note: squeekNote,
  },
  {
    slug: "mazli",
    name: "Mazli",
    kind: "community",
    category: "Whitelist raffles for communities",
    shipped: "Jun 2026",
    tagline: "Enter raffles. Win your spot. No arguments after.",
    summary:
      "Whitelist raffles for communities on Discord, Telegram and the web. Winners are drawn by a method anyone can check afterwards, wallet addresses are stored encrypted, and every campaign ends with a clean winner list and shareable proof.",
    image: "/work/mazli.webp",
    imageAlt: "Mazli home page: Enter raffles. Win your spot.",
    liveUrl: "https://mazli.xyz/",
    pingable: true,
    facts: [
      { label: "Works in", value: "Discord, Telegram and the web" },
      { label: "Built for", value: "NFT and token communities" },
      { label: "Fairness", value: "Independently verifiable draw" },
    ],
    problem:
      "Whitelist raffles run on trust, and communities are quick to shout rigged. Every draw the team can’t prove is a fight waiting to happen.",
    solution:
      "The winner draw is verifiable after the fact, so no one can claim it was fixed. Entries are encrypted at rest, and rerolls and closes run from a dashboard, not a database.",
    capabilities: [
      "Winner selection anyone can verify, with no way for the team to quietly pick favourites.",
      "Ask for roles, tasks or a wallet before anyone enters.",
      "Members save one set of wallets and use it for every win.",
      "Exports a PDF report, a shareable winner card and a CSV for the allowlist, or sends winners to a Google Sheet.",
      "Survives server restarts mid-campaign and picks up exactly where it left off.",
      "Team dashboard to reroll or close a campaign, announced live in the server.",
    ],
    engineering:
      "A pnpm monorepo: a Prisma and Postgres data package, a discord.js v14 bot, and a Next.js dashboard. The scheduler is sweep-based and crash-safe, recomputing pending draws straight from the database on boot.",
    why: "Communities shout rigged the moment a raffle ends. I built the proof in so the argument never starts, and gave the team controls so no one has to touch a database to run a campaign.",
    stack: ["TypeScript", "discord.js", "Next.js", "Prisma", "PostgreSQL", "pdfkit"],
    note: "Formerly KOS Raffles. The name comes from mazal, the Hebrew word for luck.",
  },
  {
    slug: "kospay",
    name: "KOSpay",
    kind: "community",
    category: "Stablecoin payments on Arc",
    shipped: "Aug 2026",
    tagline: "Simple stablecoin payments for communities and teams.",
    summary:
      "Pay, request and keep track of USDC on Arc. Connect a wallet and you get a balance, payment requests and one activity feed for money in and out.",
    image: "/work/kospay.webp",
    imageAlt: "KOSpay dashboard before a wallet is connected",
    liveUrl: "https://pay.koslabs.app/dashboard",
    pingable: true,
    facts: [
      { label: "Network", value: "Arc" },
      { label: "Currency", value: "USDC" },
      { label: "Built for", value: "Communities and teams" },
    ],
    problem:
      "Community teams pay moderators, artists and winners in stablecoins, then try to work out who got what from a block explorer.",
    solution:
      "Put payments, requests and history in one dashboard, on a chain where fees are paid in the same dollars people are sending.",
    capabilities: [
      "Send USDC from a connected wallet.",
      "Request a payment and see what’s still waiting on you.",
      "One activity view for everything in and out.",
    ],
    engineering:
      "A Next.js app on Arc, where USDC is both the balance and the gas.",
    stack: ["Next.js", "Arc", "USDC"],
  },
  {
    slug: "mintooor-app",
    name: "Mintooor Mini App",
    kind: "onchain",
    category: "Telegram Mini App",
    shipped: "Oct 2026",
    tagline: "The whole Mintooor account in one tap, inside Telegram.",
    summary:
      "Every chain’s balance, every NFT priced at what it would actually sell for right now, armed snipes with live countdowns, the mint calendar and a real profit view. Anything that moves money hands back to the chat for an explicit approval.",
    image: "/work/mintooor-app.webp",
    imageAlt: "Mintooor artwork: The fastest way to mint your NFT",
    liveUrl: "https://t.me/MintooorBot",
    liveLabel: "Open in Telegram",
    pingable: false,
    facts: [
      { label: "Lives in", value: "Telegram" },
      { label: "Access", value: "Members, signed in by Telegram" },
      { label: "Safety", value: "No money moves without the chat" },
    ],
    problem:
      "A chat bot is great for doing things and bad for seeing things. Checking balances across twenty networks, or whether last month’s mints paid, meant scrolling through a dozen commands.",
    solution:
      "Put the read side of the platform in a real app that lives inside Telegram. It opens instantly from a local copy and refreshes every tab in parallel, while sends, mints and listings are staged in the app and approved in the chat.",
    capabilities: [
      "Every chain’s balance, a USD total and a per-wallet breakdown across the farm.",
      "NFTs valued at the live collection-offer book, not the floor.",
      "Profit over 24H, 7D, 30D and all time: spend against what the NFTs fetch now, ROI, win rate and failed gas.",
      "Shareable PnL cards for the whole account or a single collection.",
      "Armed snipes with live countdowns, plus a mint calendar marked with the lists your wallets are on.",
    ],
    engineering:
      "One self-contained page served by the Mintooor NestJS API under a strict content security policy. Every request is authenticated by Telegram’s signed initData and gated to approved members. Balances come from one Multicall3 read per chain, and NFT values from a shared offer-book cache.",
    why: "Members were asking the bot the same questions every morning: what do I hold, what is it worth, what opens today. A screen answers that faster than any message.",
    stack: ["TypeScript", "Telegram Mini Apps", "NestJS", "grammY", "viem", "Multicall3", "OpenSea API"],
  },
  {
    slug: "outis-radar",
    name: "Outis Radar",
    kind: "onchain",
    category: "Early-token research terminal",
    shipped: "Oct 2026",
    tagline: "New tokens across 15 chains, with the risks laid out.",
    summary:
      "Finds tokens early, runs 26 risk checks on each one, tracks the wallets behind them and sends alerts to Telegram. Research data only: no score means a token is safe.",
    image: "/work/outis-radar.webp",
    imageAlt: "Outis Radar logo, a green radar sweep",
    liveUrl: "https://outis-radar.vercel.app/",
    access: "Private for now",
    pingable: true,
    facts: [
      { label: "Discovery", value: "15 chains" },
      { label: "Risk engine", value: "26 checks" },
      { label: "Access", value: "Private for now" },
    ],
    problem:
      "By the time a token is on everyone’s timeline the early part is over, and the tools that spot it sooner rarely explain why they flagged it.",
    solution:
      "Scan constantly, tag which launchpad a token came from, and show every check behind a score so it can be argued with.",
    capabilities: [
      "Discovery with launchpad tagging and graduation alerts.",
      "A transparent risk engine and a momentum ranking that explains itself.",
      "Wallet tracking with reconstructed profit and loss.",
      "Watchlists and Telegram alerts.",
      "Paper trading that never peeks ahead, to test whether a signal is worth anything.",
    ],
    engineering:
      "A TypeScript monorepo: a scan engine that normalises and merges several market-data providers, a NestJS API, a Next.js dashboard and a grammY bot, all on Postgres.",
    stack: ["TypeScript", "NestJS", "Next.js", "grammY", "Prisma", "PostgreSQL"],
  },
  {
    slug: "godpull",
    name: "GodPull",
    kind: "games",
    category: "Interactive launch experience",
    shipped: "Jul 2026",
    tagline: "A launch you play instead of a page you skim.",
    summary:
      "The Ritual Awaits: a cinematic ritual in the browser with procedural visuals, generative sound and a pull mechanic that people replay and share.",
    image: "/work/godpull.webp",
    imageAlt: "GodPull title screen: The Ritual Awaits",
    liveUrl: "https://the-ritual-awaits.vercel.app/",
    liveLabel: "Begin the ritual",
    pingable: true,
    facts: [
      { label: "Runs in", value: "Any browser, phone or desktop" },
      { label: "Assets", value: "Fully procedural, none loaded" },
      { label: "Shareable", value: "Every single result" },
    ],
    problem:
      "A launch lives or dies on attention. A static landing page states facts and gets scrolled past. Nothing about it makes someone stop, play, or send it to a friend.",
    solution:
      "Turn the launch into something you do, not something you read. An interactive ritual with cinematic animation, sound and a pull mechanic that rewards curiosity and returns a result worth sharing.",
    capabilities: [
      "Interactive gameplay with a pull mechanic built to be replayed.",
      "Cinematic animation generated live in the browser, not pre-rendered video.",
      "Procedural visuals and audio, so there is nothing heavy to download.",
      "Generated share cards that carry the experience out into social feeds.",
    ],
    engineering:
      "A Next.js frontend in strict TypeScript. Every omen, sigil, sound and share card is generated at runtime, so there are no external assets and nothing to wait on.",
    why: "Most launch pages are forgettable. I wanted to prove a launch could be something people choose to play and share, and build the frontend craft to carry it.",
    stack: ["TypeScript", "Next.js", "Tailwind CSS", "Framer Motion", "Canvas", "Web Audio"],
  },
  {
    slug: "koslabs",
    name: "KOS Labs",
    kind: "community",
    category: "Studio site",
    shipped: "Jul 2026",
    tagline: "The front door to everything KOS.",
    summary:
      "The home of KOS Labs, the studio I co-founded. It introduces the products, sets the brand and routes people into the apps.",
    image: "/work/koslabs.webp",
    imageAlt: "KOS Labs home page: Something exciting is taking shape",
    liveUrl: "https://www.koslabs.app/",
    pingable: true,
    facts: [
      { label: "Role", value: "Co-founder and engineer" },
      { label: "Routes to", value: "Mintooor and Mazli" },
      { label: "Type", value: "Marketing site" },
    ],
    problem:
      "Several products under one name need one place that says what they are and sends people to the right one.",
    solution:
      "A single quiet page that sets the tone for the brand and gets out of the way.",
    capabilities: [
      "Introduces the studio and its products.",
      "Sends visitors straight into Mintooor and Mazli.",
    ],
    engineering: "A small Next.js site in TypeScript and Tailwind.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const prettyUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/(dashboard)?$/, "");

// ── WHAT I CAN BUILD ─────────────────────────────────────────────────────────
// `ask` is how the service reads inside a message: "I need <ask>".

export interface Service {
  id: string;
  title: string;
  blurb: string;
  ask: string;
}

export const services: Service[] = [
  { id: "launch-sites", title: "Launch website", ask: "a launch website", blurb: "Fast, polished, and built to hold up on mint day." },
  { id: "token-pages", title: "Token page", ask: "a token page", blurb: "Tokenomics, chart embeds, contract address and buy links." },
  { id: "dashboards", title: "Dashboard", ask: "a dashboard", blurb: "Live onchain data, wallet state and account activity." },
  { id: "telegram-bots", title: "Telegram bot", ask: "a Telegram bot", blurb: "Mints, alerts, sales and verification by command." },
  { id: "discord-bots", title: "Discord bot", ask: "a Discord bot", blurb: "Verification, roles, raffles and automation." },
  { id: "wallet", title: "Wallet integration", ask: "a wallet integration", blurb: "Connect, sign and transact, edge cases included." },
  { id: "claim", title: "Claim portal", ask: "a claim portal", blurb: "Airdrop and allowlist claims with eligibility checks." },
  { id: "staking", title: "Staking interface", ask: "a staking interface", blurb: "Stake, unstake and rewards, wired to your contracts." },
  { id: "admin", title: "Admin panel", ask: "an admin panel", blurb: "Run the product without touching a terminal." },
  { id: "analytics", title: "Analytics", ask: "an analytics dashboard", blurb: "Holders, volume, mint progress and revenue, live." },
  { id: "automation", title: "Custom automation", ask: "custom automation", blurb: "Monitors, schedulers and execution bots." },
  { id: "contract-frontends", title: "Contract frontend", ask: "a frontend for my contracts", blurb: "A clean interface that simulates before it signs." },
];

export const clientTypes: { id: string; title: string; ask: string }[] = [
  { id: "memecoin", title: "Memecoin", ask: "a memecoin" },
  { id: "nft", title: "NFT collection", ask: "an NFT collection" },
  { id: "startup", title: "Crypto startup", ask: "a crypto startup" },
  { id: "trading", title: "Trading platform", ask: "a trading platform" },
  { id: "launchpad", title: "Launchpad", ask: "a launchpad" },
  { id: "creators", title: "Creator community", ask: "a creator community" },
  { id: "discord", title: "Discord community", ask: "a Discord community" },
  { id: "telegram", title: "Telegram community", ask: "a Telegram community" },
];

export const deadlines: { id: string; label: string; ask: string }[] = [
  { id: "asap", label: "ASAP", ask: "I need it as soon as possible." },
  { id: "two-weeks", label: "Two weeks", ask: "It needs to be live in about two weeks." },
  { id: "month", label: "A month", ask: "It needs to be live in about a month." },
  { id: "flexible", label: "Flexible", ask: "The date is flexible." },
];

// ── HOW I WORK ───────────────────────────────────────────────────────────────

export interface FieldNote {
  id: string;
  title: string;
  excerpt: string;
  body: string[];
}

export const notes: FieldNote[] = [
  {
    id: "simulate",
    title: "Simulate before you spend",
    excerpt: "In production, optimism is a liability. Prove it, then send it.",
    body: [
      "Every mint Mintooor makes is simulated before anything leaves a wallet, including a detector for drainer and approval side-effects. If the data is wrong, the simulation fails and nothing is broadcast.",
      "This came straight out of food production thinking: you don’t taste-test the whole batch, you validate the process so the bad batch never ships. Same instinct, different chain.",
      "It’s the one invariant I will never trade for speed. Fast is good. Fast and wrong is how you lose real money.",
    ],
  },
  {
    id: "automation",
    title: "Building automation systems",
    excerpt: "The best system is the one you stop thinking about. It just runs.",
    body: [
      "Automation isn’t about doing things faster. It’s about removing yourself from the loop so the system keeps its promise whether or not you’re awake.",
      "Mintooor started as a way to mint one drop without fat-fingering a contract address. It became a 24/7 engine that snipes, copies, lists and sweeps, because every time I solved one manual step, the next one became the bottleneck.",
      "The lesson: build the boring reliability first. Persistence, restarts, failover. The flashy feature is worthless if the process dies overnight.",
    ],
  },
  {
    id: "race",
    title: "A race is decided in one block",
    excerpt: "If you send when the sale opens, you are already late.",
    body: [
      "I pulled apart a hot open on Robinhood Chain block by block. The supply was gone within five blocks, and every winner had a transaction sitting in the queue before the sale flipped.",
      "So Mintooor stopped reacting to the open. It now streams pre-signed transactions across the exact moment, and a small factory contract lets one queue slot carry many mints.",
      "Every race also gets an autopsy afterwards that names why it was won or lost. Guessing is how you lose the same race twice.",
    ],
  },
  {
    id: "fairness",
    title: "Fairness only counts if anyone can check it",
    excerpt: "Trust is a feature you have to engineer, not assume.",
    body: [
      "Mazli taught me that a raffle that says ‘trust me, it’s random’ is worth nothing.",
      "So the draw is verifiable: an HMAC over a committed random seed, with a PDF, an image and a CSV anyone can audit. The scheduler is crash-safe and rebuilds its state from the database, because a server can and will restart at the worst moment.",
      "Community infrastructure lives or dies on perceived fairness. Make the proof downloadable and the arguments disappear.",
    ],
  },
  {
    id: "systems",
    title: "Systems thinking from engineering",
    excerpt: "A protocol is a production line. Things break under load, so design for it.",
    body: [
      "Studying food engineering and working a production floor gave me a different lens than most people building in crypto. I think in throughput, failure modes and quality control.",
      "When an RPC endpoint hit its daily limit and took every read down with it, the fix wasn’t a patch but a resilient fallback across multiple providers, so one dead node can’t break everything. That’s process design, not crypto.",
      "Decentralization, reliability and simulation-before-spend all rhyme with the same idea: build the system so it holds when conditions don’t.",
    ],
  },
];

// ── SHIPPING LOG (newest first) ──────────────────────────────────────────────

export interface LogEntry {
  id: string;
  when: string;
  title: string;
  detail: string;
  slug?: string;
}

export const shippingLog: LogEntry[] = [
  { id: "mazli", when: "Dec 2026", title: "KOS Raffles became Mazli", detail: "New name, new look and its own home at mazli.xyz.", slug: "mazli" },
  { id: "beyond-evm", when: "Dec 2026", title: "Took Mintooor beyond EVM", detail: "Solana, Bitcoin and NEAR are now supported next to the 20 EVM chains.", slug: "mintooor" },
  { id: "artcheck", when: "Dec 2026", title: "Released artcheck", detail: "A free check for copied NFT art, with 166,989 known artworks behind it.", slug: "artcheck" },
  { id: "docs", when: "Dec 2026", title: "Published the Mintooor docs", detail: "A full guide to setup, every feature and its defaults." },
  { id: "squeek", when: "Nov 2026", title: "Shipped three Squeekchain builds", detail: "A walkable 3D archive, a provably fair arcade and a survival game with its own 3D runner.", slug: "squeek-arcade" },
  { id: "radar", when: "Oct 2026", title: "Built Outis Radar", detail: "Token discovery on 15 chains, 26 risk checks, wallet tracking and paper trading.", slug: "outis-radar" },
  { id: "miniapp", when: "Oct 2026", title: "Launched the Mintooor Mini App", detail: "Wallets, NFTs at live offers, snipes and profit one tap away, with money moves still approved in the chat.", slug: "mintooor-app" },
  { id: "ai", when: "Oct 2026", title: "Added an AI layer to Mintooor", detail: "Claude reads each drop’s site, contract and X activity and gives a verdict, with a deep research mode that cites its sources." },
  { id: "engine", when: "Sep 2026", title: "Rebuilt launch execution for sub-second opens", detail: "Pre-signed transaction streams across the flip, a mint factory contract, and a written autopsy for every race." },
  { id: "kospay", when: "Aug 2026", title: "Started KOSpay", detail: "Stablecoin payments and requests for communities, on Arc.", slug: "kospay" },
  { id: "godpull", when: "Jul 2026", title: "Opened GodPull", detail: "A launch you play in the browser, with everything generated on the spot.", slug: "godpull" },
  { id: "raffles", when: "Jun 2026", title: "Launched KOS Raffles, now Mazli", detail: "Verifiable whitelist raffles with encrypted entries, a team dashboard and exportable proof.", slug: "mazli" },
  { id: "mintooor", when: "Jun 2026", title: "Shipped Mintooor", detail: "From prototype to always-on production infrastructure, handling real funds on mainnet.", slug: "mintooor" },
  { id: "web3", when: "Before", title: "Moved into Web3 full-time", detail: "Years of research into privacy, DePIN and AI infrastructure, then co-founded KOS Labs." },
  { id: "origin", when: "Before", title: "Engineering foundation", detail: "Formal engineering training and time on a real production floor, designing for throughput, quality control and failure under load." },
];

// ── WHAT I BUILD WITH ────────────────────────────────────────────────────────

export const stack: { label: string; items: string[] }[] = [
  {
    label: "Chains",
    items: ["Ethereum", "Solana", "Bitcoin", "NEAR", "Base", "Arbitrum", "Optimism", "Polygon", "BNB Chain", "opBNB", "Linea", "Blast", "Scroll", "Zora", "Shape", "Stable", "Robinhood Chain", "Elysium", "Abstract", "Ink", "Unichain", "HyperEVM", "Arc"],
  },
  { label: "Onchain", items: ["viem", "ethers.js", "wagmi", "WalletConnect", "Seaport", "Solidity", "EIP-7702"] },
  { label: "Frontend", items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "Three.js"] },
  { label: "Backend", items: ["NestJS", "Node.js", "PostgreSQL", "Prisma", "Redis"] },
  { label: "Running it", items: ["Vercel", "Neon", "Supabase", "AWS EC2", "Docker", "PM2", "GitHub Actions", "Railway"] },
];

export const navItems = [
  { id: "work", label: "Work" },
  { id: "status", label: "Status" },
  { id: "play", label: "Play" },
  { id: "start", label: "Hire me" },
  { id: "notes", label: "How I work", short: "Notes" },
  { id: "log", label: "Log" },
] as const;
