import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBookingInfo } from "@/lib/booking-info";
import { getOfficeBookings, getOfficePeople } from "@/lib/data/office";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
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

  return (
    <Suspense fallback={<p>{getDictionary(lang).admin.loading}</p>}>
      <Today lang={lang} />
    </Suspense>
  );
}

async function Today({ lang }: { lang: Locale }) {
  const bookings = await getOfficeBookings(lang);
  const { ids } = await getOfficePeople(lang);
  return <TodayView bookings={bookings} waitingIds={ids.filter((item) => item.status === "waiting").length} info={await getBookingInfo(lang)} t={getDictionary(lang).admin} />;
}
