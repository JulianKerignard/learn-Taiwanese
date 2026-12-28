import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Contents, TabBar, TopBar } from "@/components/SiteNav";
import HashLinks from "@/components/HashLinks";
import ContentLanguageProvider from "@/components/ContentLanguage";
import { LANGUAGE_SEGMENTS, getLanguage, type LanguageCode } from "@/lib/language";
import jaTouchIcon from "./icons/ja.png";
import jaIcon from "./icons/ja.svg";
import zhTouchIcon from "./icons/zh.png";
import zhIcon from "./icons/zh.svg";

/**
 * One square of the book per edition: 日, 中. Imported rather than left to the
 * file convention, so that they are served under /_next, which the vhost already
 * forwards; the domain's own /favicon.ico belongs to another site.
 */
const ICONS: Record<LanguageCode, Metadata["icons"]> = {
  ja: { icon: { url: jaIcon.src, type: "image/svg+xml" }, apple: jaTouchIcon.src },
  zh: { icon: { url: zhIcon.src, type: "image/svg+xml" }, apple: zhTouchIcon.src },
};

export function generateStaticParams() {
  return LANGUAGE_SEGMENTS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) return {};
  const { name, tagline, code } = language;
  return { title: { template: `%s · ${name}`, default: name }, description: tagline, icons: ICONS[code] };
}

export default async function LanguageLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();

  return (
    <ContentLanguageProvider lang={language.segment}>
      <HashLinks />
      <div data-lang={language.code}>
        <a href="#main-content" className="skip-link">
          Aller au contenu principal
        </a>
        <TopBar lang={language.segment} />
        {/* Full width: a page opens with a PageHead, then sets its text in `.page`.
            Clipped: a stamp lands from above the page, wider than a phone at first. */}
        <main id="main-content" className="min-h-[70vh] overflow-x-clip">
          {children}
        </main>
        <Contents lang={language.segment} />
        <TabBar lang={language.segment} />
      </div>
    </ContentLanguageProvider>
  );
}
