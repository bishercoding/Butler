import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBookingInfo } from "@/lib/booking-info";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { BookingList } from "./booking-list";

type Props = PageProps<"/[lang]/bookings">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.bookings.title} | ${t.name}` };
}

export default async function BookingsPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const info = await getBookingInfo(lang);

  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-28 pt-8 sm:px-8 lg:pt-12">
      <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{info.t.title}</h1>
      <BookingList info={info} />
    </div>
  );
}
