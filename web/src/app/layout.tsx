import type { Metadata } from "next";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource-variable/hanken-grotesk";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import { SiteFooter } from "@/components/JoinAndFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://thereset.co.ke"),
  title: { default: "The Reset | A Space for Becoming", template: "%s | The Reset" },
  description:
    "Your growth, in motion. A personal growth and development community built on four pillars: grow, discover, connect and move. Join free.",
  openGraph: {
    title: "The Reset | A Space for Becoming",
    description: "Your growth, in motion. Join The Reset free.",
    locale: "en_KE",
    siteName: "The Reset",
    type: "website",
  },
  icons: { icon: "/favicon.ico" },
};

export const viewport = { themeColor: "#542F3A" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-KE">
      <body className="antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-merlot focus:px-5 focus:py-3 focus:text-ivory">
          Skip to content
        </a>
        <SiteHeader />
        <div id="main">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
