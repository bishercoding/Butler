import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getButlers } from "@/lib/data";
import { getToday } from "@/lib/data/today";
import { getOfficeBookings } from "@/lib/data/office";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { OfficeCalendar } from "./office-calendar";

type Props = PageProps<"/[lang]/admin/calendar">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.nav.calendar} | ${t.name}` };
}

export default async function AdminCalendarPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={<p>{getDictionary(lang).admin.loading}</p>}>
      <Calendar lang={lang} />
    </Suspense>
  );
}

async function Calendar({ lang }: { lang: Locale }) {
  const bookings = await getOfficeBookings(lang);
  const [{ calendar }, butlers] = await Promise.all([getToday(), getButlers()]);
  return (
    <OfficeCalendar
      locale={lang}
      butlers={butlers.map(({ id, name }) => ({ id, name: name[lang] }))}
      bookings={bookings}
      daysOff={calendar.blocked}
      t={getDictionary(lang).admin}
    />
  );
}
