import type { Metadata } from "next";
import "@fontsource-variable/lora";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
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
      <body className="grain antialiased">
        <SmoothScroll />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
