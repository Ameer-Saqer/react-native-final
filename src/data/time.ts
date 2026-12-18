// Sample timestamps are relative to the moment the app starts,
// so the chat list always shows realistic "today / yesterday" times.
export const START_TIME = Date.now();

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** A timestamp in the past, e.g. ago({ hours: 2, minutes: 5 }). */
export function ago({ days = 0, hours = 0, minutes = 0 }: { days?: number; hours?: number; minutes?: number }): number {
  return START_TIME - days * DAY - hours * HOUR - minutes * MINUTE;
}
