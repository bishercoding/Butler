import "server-only";
import { getButlers, getSettings, getTasks } from "./data";
import type { TaskId } from "./data/types";
import { getDictionary, type Locale } from "./i18n";

/** Names and texts that the booking pages need in the browser, in one language. */
export async function getBookingInfo(locale: Locale) {
  const [butlers, tasks, settings] = await Promise.all([getButlers(), getTasks(), getSettings()]);
  const { book, bookings } = getDictionary(locale);
  return {
    locale,
    butlers: Object.fromEntries(
      butlers.map(({ id, name }) => [id, { name: name[locale] }]),
    ) as Partial<Record<string, { name: string }>>,
    demoMode: settings.demoMode,
    tasks: Object.fromEntries(tasks.map(({ id, name }) => [id, name[locale]])) as Record<TaskId, string>,
    officePhone: settings.officePhone,
    settings,
    t: {
      ...bookings,
      labels: book.form.done,
      governorates: book.form.address.governorates,
      hours: book.form.when.hours,
      to: book.to,
    },
  };
}

export type BookingInfo = Awaited<ReturnType<typeof getBookingInfo>>;
