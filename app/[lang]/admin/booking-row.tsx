import Link from "next/link";
import { bookingDates } from "@/components/booking-view";
import type { Dictionary } from "@/content/en";
import type { BookingInfo } from "@/lib/booking-info";
import type { Booking } from "@/lib/data/types";
import { formatHours } from "@/lib/format";
import { bookingPhase } from "@/lib/rules/my-bookings";

type Props = { booking: Booking; info: BookingInfo; now: number; t: Dictionary["admin"] };

/** One line in the office lists. The whole line opens the booking. */
export function BookingRow({ booking, info, now, t }: Props) {
  const { locale } = info;
  const { governorate, area } = booking.address;

  return (
    <li>
      <Link
        href={`/${locale}/admin/bookings/details?booking=${booking.number}`}
        className="grid gap-x-6 gap-y-1 px-2 py-4 hover:bg-sand sm:grid-cols-[1fr_1.4fr_1fr_auto]"
      >
        <span>
          <span className="block font-semibold">{info.butlers[booking.butlerId].name}</span>
          <span dir="ltr" className="text-sm text-forest-soft">
            {booking.number}
          </span>
        </span>
        <span>
          <span className="block">{bookingDates(booking, info)}</span>
          <span className="text-sm text-forest-soft">{formatHours(booking.time, info.t.hours, locale)}</span>
        </span>
        <span className="min-w-0 wrap-anywhere">
          <span className="block">{booking.customerName || t.noName}</span>
          <span className="text-sm text-forest-soft">
            {[governorate && info.t.governorates[governorate], area].filter(Boolean).join(locale === "ar" ? "، " : ", ")}
          </span>
        </span>
        <span className="text-sm font-medium text-bronze">{info.t.phase[bookingPhase(booking, now)]}</span>
      </Link>
    </li>
  );
}
