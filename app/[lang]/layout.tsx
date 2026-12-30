import type { Metadata } from "next";
import { El_Messiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoControls } from "@/components/demo-controls";
import { Logo } from "@/components/logo";
import { SiteHeader } from "@/components/site-header";
import { getDictionary, getDirection, hasLocale, locales } from "@/lib/i18n";
import "../globals.css";

// Both fonts include Arabic and Latin letters, so the two languages match.
const heading = El_Messiri({
  variable: "--font-heading",
  subsets: ["arabic", "latin"],
});

const body = IBM_Plex_Sans_Arabic({
  variable: "--font-body",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return {
    ...getDictionary(lang).meta,
    // Keep the demo out of search engines until launch.
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <html
      lang={lang}
      dir={getDirection(lang)}
      className={`${heading.variable} ${body.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-10 focus:rounded focus:bg-cream focus:px-4 focus:py-3"
        >
          {t.skip}
        </a>
        <p className="bg-gold px-5 py-2 text-center text-sm font-medium">{t.demo}</p>
        <SiteHeader locale={lang} t={t} />
        <main id="content" className="flex-1">
          {children}
        </main>
        {/* The space below keeps the text clear of the Demo controls button. */}
        <footer className="border-t border-forest/15 pb-16">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <Logo name={t.name} />
            <p className="text-forest-soft">{t.footer}</p>
            <nav aria-label={t.info.help} className="flex gap-6">
              {(["help", "rules", "privacy"] as const).map((page) => (
                <Link key={page} href={`/${lang}/${page}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {t.info[page]}
                </Link>
              ))}
            </nav>
          </div>
        </footer>
        <DemoControls locale={lang} t={t.demoControls} />
      </body>
    </html>
  );
}
