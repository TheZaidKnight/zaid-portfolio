import type { Metadata, Viewport } from "next";
import { Cinzel, Geist } from "next/font/google";
import { GITHUB_URL, profile } from "@/data/profile";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel" });

const title = `${profile.name} | ${profile.roles[0]}`;

export const metadata: Metadata = {
  title,
  description: profile.pitch,
  authors: [{ name: profile.name, url: GITHUB_URL }],
  openGraph: { type: "website", locale: "en_US", title, description: profile.pitch },
};

export const viewport: Viewport = {
  themeColor: "#1e1711",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={cn(geist.variable, cinzel.variable, "font-sans")}>
      <body className="antialiased">
        {/* Entrance animations start hidden, so show everything when there are no scripts to run them. */}
        <noscript>
          <style>{'[style*="opacity:0"] { opacity: 1 !important; transform: none !important; }'}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
