import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Locale } from "../i18n";
import type { Database } from "./database.types";
import type { OfficePeople } from "./office-types";
import type { Booking } from "./types";
import { officeCookie, supabaseSettings } from "./office-session";

/** A database connection as the signed-in office user. Make a new one for every request. */
export async function createOfficeClient() {
  const jar = await cookies();
  const { url, key } = supabaseSettings();
  return createServerClient<Database>(url, key, {
    cookieOptions: officeCookie,
    cookies: {
      getAll: () => jar.getAll(),
      setAll(items) {
        try {
          for (const { name, value, options } of items) jar.set(name, value, options);
        } catch {
          // Pages cannot set cookies. The proxy has already renewed the login.
        }
      },
    },
  });
}

export type Staff = { name: string };

/** The signed-in office user, or null. Asks Supabase each time, so removed people lose access. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const client = await createOfficeClient();
  const { data } = await client.auth.getUser();
  if (!data.user) return null;
  const { data: staff } = await client.from("staff").select("name").eq("user_id", data.user.id).maybeSingle();
  return staff;
});

/** Call this first in every office page and action, before loading anything. */
export async function requireStaff(locale: Locale): Promise<Staff> {
  return (await getStaff()) ?? redirect(`/${locale}/admin/login`);
}

/** All bookings, for office pages. Checks the login first. */
export async function getOfficeBookings(locale: Locale): Promise<Booking[]> {
  await requireStaff(locale);
  const { data, error } = await (await createOfficeClient()).rpc("office_bookings");
  if (error) throw new Error(`Could not load bookings: ${error.message}`);
  return data as unknown as Booking[];
}

/** Butlers with private details, ID checks and reviews. Checks the login first. */
export async function getOfficePeople(locale: Locale): Promise<OfficePeople> {
  await requireStaff(locale);
  const { data, error } = await (await createOfficeClient()).rpc("office_people");
  if (error) throw new Error(`Could not load the office data: ${error.message}`);
  return data as unknown as OfficePeople;
}
