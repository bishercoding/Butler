import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBookingInfo } from "@/lib/booking-info";
import { getOfficeBookings } from "@/lib/data/office";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { AllBookings } from "./all-bookings";

type Props = PageProps<"/[lang]/admin/bookings">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.nav.bookings} | ${t.name}` };
}

export default async function AdminBookingsPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={<p>{getDictionary(lang).admin.loading}</p>}>
      <Bookings lang={lang} />
    </Suspense>
  );
}

async function Bookings({ lang }: { lang: Locale }) {
  const bookings = await getOfficeBookings(lang);
  return <AllBookings bookings={bookings} info={await getBookingInfo(lang)} t={getDictionary(lang).admin} />;
}
