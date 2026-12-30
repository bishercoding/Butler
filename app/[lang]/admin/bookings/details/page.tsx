import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBookingInfo } from "@/lib/booking-info";
import { getDictionary, hasLocale } from "@/lib/i18n";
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
  const t = getDictionary(lang).admin;

  return (
    <Suspense fallback={<p>{t.loading}</p>}>
      <OfficeBooking info={await getBookingInfo(lang)} t={t} />
    </Suspense>
  );
}
