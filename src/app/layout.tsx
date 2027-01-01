import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zaid Masood — Full-Stack Engineer & AI Integrations",
  description:
    "Portfolio of Zaid Masood, a Full-Stack Engineer working with Next.js, TypeScript, AI/RAG, AWS and Docker.",
  keywords: [
    "Zaid Masood",
    "Full-Stack Developer",
    "MERN Stack",
    "AI Integration",
    "NLP",
    "LangChain",
    "React",
    "Node.js",
    "Quality Assurance",
    "Next.js",
    "TypeScript",
  ],
  authors: [{ name: "Zaid Masood", url: "https://github.com/TheZaidKnight" }],
  creator: "Zaid Masood",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Zaid Masood — Full-Stack Engineer & AI Integrations",
    description:
      "Building intelligent, scalable applications with the MERN stack and AI-powered capabilities.",
    siteName: "Zaid Masood Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zaid Masood — Full-Stack Engineer & AI Integrations",
    description:
      "Building intelligent, scalable applications with the MERN stack and AI-powered capabilities.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#1e1711",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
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
