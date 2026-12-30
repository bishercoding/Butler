import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBookingInfo } from "@/lib/booking-info";
import { requireStaff } from "@/lib/data/office";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { OfficeBooking } from "./office-booking";

type Props = PageProps<"/[lang]/admin/bookings/details">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.nav.bookings} | ${t.name}` };
}

export default async function AdminBookingPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={<p>{getDictionary(lang).admin.loading}</p>}>
      <Details lang={lang} />
    </Suspense>
  );
}

async function Details({ lang }: { lang: Locale }) {
  await requireStaff(lang);
  return <OfficeBooking info={await getBookingInfo(lang)} t={getDictionary(lang).admin} />;
}
