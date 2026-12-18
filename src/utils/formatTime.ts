// Time labels in the style of Telegram for Android. `now` is a parameter so tests are predictable.

const DAY = 24 * 60 * 60 * 1000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_SHORT = MONTHS.map(m => m.slice(0, 3));

const pad = (n: number) => String(n).padStart(2, '0');

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** "14:05" — used inside message bubbles. */
export function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Chat list: today -> "14:05", this week -> "Mon", this year -> "Dec 12", older -> "12.12.25". */
export function formatChatListTime(ts: number, now: number = Date.now()): string {
  const days = Math.round((startOfDay(now) - startOfDay(ts)) / DAY);
  const d = new Date(ts);
  if (days <= 0) return formatClock(ts);
  if (days < 7) return WEEKDAYS[d.getDay()];
  if (d.getFullYear() === new Date(now).getFullYear()) return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${String(d.getFullYear()).slice(2)}`;
}

/** Date separator in chats: "Today", "Yesterday", "December 12", "December 12, 2025". */
export function formatDateSeparator(ts: number, now: number = Date.now()): string {
  const days = Math.round((startOfDay(now) - startOfDay(ts)) / DAY);
  const d = new Date(ts);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  const label = `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  return d.getFullYear() === new Date(now).getFullYear() ? label : `${label}, ${d.getFullYear()}`;
}

/** True when two timestamps fall on different calendar days (where a date separator goes). */
export function isDifferentDay(a: number, b: number): boolean {
  return startOfDay(a) !== startOfDay(b);
}

/** "last seen 12 minutes ago" style text for a user's status line. */
export function formatLastSeen(ts: number, now: number = Date.now()): string {
  const minutes = Math.floor((now - ts) / 60_000);
  if (minutes < 1) return 'last seen just now';
  if (minutes < 60) return `last seen ${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const days = Math.round((startOfDay(now) - startOfDay(ts)) / DAY);
  if (days <= 0) return `last seen at ${formatClock(ts)}`;
  if (days === 1) return `last seen yesterday at ${formatClock(ts)}`;
  return `last seen ${formatChatListTime(ts, now)}`;
}

/** "1.2K" for view counters. */
export function formatCount(value: number): string {
  if (value < 1000) return String(value);
  if (value < 1_000_000) return `${(value / 1000).toFixed(value < 10_000 ? 1 : 0).replace(/\.0$/, '')}K`;
  return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
}
