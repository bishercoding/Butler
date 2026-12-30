import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { CLOCK_COOKIE, parseClockOffset } from "./demo-clock";

/** `now` follows the Demo controls. `realNow` does not. Use inside <Suspense>. */
export async function getClock(): Promise<{ now: Date; realNow: Date }> {
  const cookie = (await cookies()).get(CLOCK_COOKIE)?.value;
  await io();
  const realNow = new Date();
  return { realNow, now: new Date(realNow.getTime() + parseClockOffset(cookie)) };
}
