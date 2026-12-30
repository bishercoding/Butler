import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingView } from "@/components/booking-view";
import { getBookingInfo } from "@/lib/booking-info";
import { getDictionary, hasLocale } from "@/lib/i18n";

type Props = PageProps<"/[lang]/book/confirmed">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.bookings.confirmed} | ${t.name}` };
}

export default async function ConfirmedPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const info = await getBookingInfo(lang);

  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-28 pt-8 sm:px-8 lg:pt-12">
      <Suspense fallback={<p>{info.t.loading}</p>}>
        <BookingView info={info} justBooked />
      </Suspense>
    </div>
  );
}
