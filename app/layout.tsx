import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Pixelify_Sans } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Field } from "@/components/site/Field";
import { identity, xLink } from "@/lib/data";

const host = Host_Grotesk({ subsets: ["latin"], variable: "--font-host", display: "swap" });
const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--font-pixelify", display: "swap" });

const title = "Outis · Web3 developer";
const description =
  "Outis builds the software crypto projects launch on: launch sites, dashboards, claim and staking portals, Telegram and Discord bots. Available for freelance work.";

export const metadata: Metadata = {
  metadataBase: new URL(identity.url),
  title: { default: title, template: "%s · Outis" },
  description,
  keywords: ["Outis", "heyoutis", "Web3 developer", "freelance Web3 developer", "crypto website developer", "token landing page", "NFT mint bot", "Telegram bot developer", "Discord bot developer", "Mintooor", "artcheck", "KOS Labs"],
  authors: [{ name: identity.name, url: identity.url }],
  icons: { icon: "/favicon.ico", apple: "/favicon.ico" },
  openGraph: { title, description, type: "website", url: identity.url, siteName: "Outis" },
  twitter: { card: "summary_large_image", title, description, creator: xLink.handle, site: xLink.handle },
};

export const viewport: Viewport = { themeColor: "#f4f7f1", width: "device-width", initialScale: 1 };

// Runs before paint so the page never flashes the wrong theme.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;if(t==="dark"){var m=document.querySelector('meta[name="theme-color"]');m&&m.setAttribute("content","#16111d")}}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${host.variable} ${pixel.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript><style>{`.skel{display:none!important}`}</style></noscript>
      </head>
      <body className="antialiased">
        <MotionConfig reducedMotion="user">
          <Field />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </MotionConfig>
      </body>
    </html>
  );
}
