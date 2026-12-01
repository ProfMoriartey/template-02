import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Mono, Instrument_Sans } from "next/font/google";
import { site } from "@/content/site";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz", "wdth"] });
const body = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], style: ["normal", "italic"] });
const mono = DM_Mono({ variable: "--font-dm-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: `${site.name} · ${site.tagline}`,
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ece9f4" },
    { media: "(prefers-color-scheme: dark)", color: "#16111f" },
  ],
};

/**
 * Runs before paint:
 * - data-js: CSS may hide things that animate in (without JavaScript everything is simply shown)
 * - data-theme: the visitor's saved choice, else their system setting
 * - reduced motion: the scroll story lays out as plain blocks and reveals are off
 * - if the page has not started after 5 s (script blocked or failed), reveals are switched off
 */
const PRE_PAINT = `(function(){var d=document.documentElement;d.dataset.js="";
try{var t=localStorage.getItem("vidakai-theme");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.theme=t}catch(e){}
if(matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.storyStatic="";d.dataset.revealOff=""}
setTimeout(function(){if(!("ready" in d.dataset))d.dataset.revealOff=""},5000)})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll>
          <Header />
          {children}
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
