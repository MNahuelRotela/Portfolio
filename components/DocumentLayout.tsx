import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { Language } from "../content/portfolio";
import "../app/globals.css";
import "../app/quest.css";
import "../app/quest-world.css";

const geist = localFont({ src: "../app/fonts/geist.woff2", variable: "--font-sans", display: "swap", weight: "100 900" });
const mono = localFont({ src: "../app/fonts/geist-mono.woff2", variable: "--font-mono", display: "swap", weight: "100 900", preload: false });
const site = "https://nahuel-rotela-portfolio.vercel.app";

export function getMetadata(language: Language): Metadata {
  const title = "Nahuel Matías Rotela | AI-enabled Software Engineer & Tech Lead";
  const description = language === "es"
    ? "Tech Lead hands-on en Tarragona. Sistemas distribuidos, motores de cálculo, arquitectura y desarrollo asistido por IA con SDD, agentes y validación humana."
    : "Hands-on Tech Lead in Tarragona, Spain. Distributed systems, calculation engines, architecture and AI-assisted engineering with SDD, agents and human validation.";
  return {
    metadataBase: new URL(site),
    title, description,
    alternates: { canonical: language === "es" ? "/es" : "/en", languages: { es: "/es", en: "/en", "x-default": "/" } },
    authors: [{ name: "Nahuel Matías Rotela" }],
    openGraph: {
      type: "website", title, description, siteName: "Nahuel Rotela",
      locale: language === "es" ? "es_ES" : "en_GB",
      alternateLocale: [language === "es" ? "en_GB" : "es_ES"],
      url: language === "es" ? `${site}/es` : `${site}/en`,
      images: [{ url: "/editorial/social.jpg", width: 1200, height: 630, alt: "Nahuel Rotela — AI-enabled Software Engineer" }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/editorial/social.jpg"] },
    icons: { icon: "/icon.svg" },
  };
}
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f3f1e9" }, { media: "(prefers-color-scheme: dark)", color: "#0c100f" }],
  colorScheme: "light dark",
};

const person = {
  "@context": "https://schema.org", "@type": "Person",
  name: "Nahuel Matías Rotela", jobTitle: "AI-enabled Software Engineer & Tech Lead",
  url: site, sameAs: ["https://www.linkedin.com/in/nahuelrotela"],
  knowsAbout: ["Software engineering", "Technical leadership", "Distributed systems", "Spec-Driven Development", "Node.js", "PostgreSQL", "Angular", "React"],
  address: { "@type": "PostalAddress", addressLocality: "Tarragona", addressCountry: "ES" },
};

export function DocumentLayout({ children, language }: { children: React.ReactNode; language: Language }) {
  // App Router root document; this synchronous script prevents a saved-theme flash.
  /* eslint-disable @next/next/no-head-element */
  return <html lang={language} suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: `try { const s=localStorage.getItem("portfolio-theme"); if(s==="dark"||s==="light")document.documentElement.dataset.theme=s; } catch (_) {}` }}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}/>
  </head><body className={`${geist.variable} ${mono.variable}`}>{children}</body></html>;
  /* eslint-enable @next/next/no-head-element */
}
