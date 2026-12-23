import type { Metadata } from "next";
import { TechnocoreGuide } from "@/components/sections/TechnocoreGuide";
import { xLink } from "@/lib/data";

const title = "Technocore Without a Laptop";
const pitch = "Create your own Technocore DID and publish a signed message using nothing but a phone.";
const image = { url: "/og/technocore.jpg", width: 1200, height: 630, alt: "Technocore without a laptop. Make your own DID with nothing but a phone." };

export const metadata: Metadata = {
  title,
  description:
    "A beginner field guide to creating your own Technocore DID and publishing a signed message using only a phone. Covers GitHub Codespaces and Termux, and where your private key is born on each route.",
  alternates: { canonical: "/technocore" },
  openGraph: {
    title,
    description: pitch,
    type: "article",
    url: "/technocore",
    siteName: "Outis",
    images: [image],
  },
  twitter: { card: "summary_large_image", title, description: pitch, creator: xLink.handle, site: xLink.handle, images: [image] },
};

export default function TechnocorePage() {
  return <TechnocoreGuide />;
}
