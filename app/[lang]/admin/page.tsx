import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBookingInfo } from "@/lib/booking-info";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { TodayView } from "./today-view";

type Props = PageProps<"/[lang]/admin">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.title} | ${t.name}` };
}

export default async function AdminTodayPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <TodayView info={await getBookingInfo(lang)} t={getDictionary(lang).admin} />;
}
