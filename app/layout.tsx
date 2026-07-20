import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nahuelrotela.dev"),
  title: "Nahuel Matías Rotela | Backend, Full Stack & Tech Lead",
  description:
    "Backend and Full Stack Engineer based in Tarragona. Tech Lead working across distributed systems, APIs, enterprise frontend, data, cloud and technical delivery.",
  keywords: [
    "Nahuel Matías Rotela",
    "Backend Engineer",
    "Full Stack Developer Spain",
    "Tech Lead Tarragona",
    "Node.js Developer",
    "TypeScript",
    "NestJS",
    "Express.js",
    "Angular",
    "React",
    "PostgreSQL",
    "Microservices",
    "Docker",
    "AWS",
    "GCP",
    "REST APIs",
    "Solutions Engineer",
  ],
  authors: [{ name: "Nahuel Matías Rotela" }],
  creator: "Nahuel Matías Rotela",
  openGraph: {
    type: "website",
    locale: "es_ES",
    alternateLocale: "en_GB",
    title: "Nahuel Matías Rotela | Backend, Full Stack & Tech Lead",
    description:
      "Building reliable systems across APIs, enterprise frontend, data, cloud, workers and business workflows.",
    siteName: "Nahuel Rotela — Portfolio",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eeece5" },
    { media: "(prefers-color-scheme: dark)", color: "#050706" },
  ],
  colorScheme: "light dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Nahuel Matías Rotela",
  jobTitle: "Backend / Full Stack Engineer & Tech Lead",
  url: "https://nahuelrotela.dev",
  email: "mailto:nahuelmatiasrotela@gmail.com",
  telephone: "+34651361586",
  sameAs: ["https://www.linkedin.com/in/nahuelrotela"],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Tarragona",
    addressCountry: "ES",
  },
  knowsAbout: [
    "Node.js",
    "TypeScript",
    "NestJS",
    "Express.js",
    "Angular",
    "React",
    "PostgreSQL",
    "Distributed systems",
    "REST APIs",
    "Microservices",
    "Docker",
    "AWS",
    "GCP",
    "Technical leadership",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const saved = localStorage.getItem("portfolio-theme");
                const theme = saved === "light" || saved === "dark"
                  ? saved
                  : matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
                document.documentElement.dataset.theme = theme;
                document.documentElement.style.colorScheme = theme;
              } catch (_) {}
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className={`${inter.variable} ${plexMono.variable}`}>{children}</body>
    </html>
  );
}
