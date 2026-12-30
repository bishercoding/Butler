import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { LoginForm } from "./login-form";

type Props = PageProps<"/[lang]/admin/login">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.login.title} | ${t.name}` };
}

export default async function LoginPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang).admin.login;

  return (
    <div className="mx-auto w-full max-w-md px-5 pb-28 pt-8 sm:px-8 lg:pt-12">
      <h1 className="font-display text-4xl font-bold">{t.title}</h1>
      <p className="mt-3 leading-7 text-forest-soft">{t.text}</p>
      <LoginForm locale={lang} t={t} />
    </div>
  );
}
