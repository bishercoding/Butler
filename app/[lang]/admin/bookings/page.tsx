import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBookingInfo } from "@/lib/booking-info";
import { getDictionary, hasLocale } from "@/lib/i18n";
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
  return <AllBookings info={await getBookingInfo(lang)} t={getDictionary(lang).admin} />;
}
