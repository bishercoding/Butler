// The Demo controls can move "now", to try rules such as the 24-hour limit.
// The difference from the real time is kept in a cookie, so the server and the
// browser agree. Removed in Part 2.
export const CLOCK_COOKIE = "butler-demo-clock";

const YEAR = 365 * 24 * 60 * 60 * 1000;

/** Reads the cookie value. Anything strange means "use the real time". */
export function parseClockOffset(value: string | undefined): number {
  const offset = Number(value);
  return Number.isFinite(offset) && Math.abs(offset) <= YEAR ? offset : 0;
}
