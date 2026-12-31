import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { profile } from "@/data/content";
import "./globals.css";

const title = profile.name + " | " + profile.focus;
export const metadata: Metadata = {
  metadataBase: new URL(profile.site),
  title,
  description: profile.intro,
  alternates: { canonical: "/" },
  openGraph: { title, url: profile.site, description: profile.intro, type: "profile" },
  twitter: { card: "summary_large_image", title, description: profile.intro },
};

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: profile.site,
  email: profile.email,
  sameAs: [profile.github, profile.linkedin, profile.twitter],
  description: profile.intro,
};

// Set the saved preference before paint. CSS handles the system default.
const themeInit = `try {
  const theme = localStorage.getItem('theme');
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
} catch {}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={GeistSans.className} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        <a href="#main-content" className="skip">Skip to main content</a>
        {children}
      </body>
    </html>
  );
}
