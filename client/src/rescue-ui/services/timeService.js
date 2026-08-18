/**
 * timeService — pure time math: current time minus a stored timestamp.
 * Nothing here is a hardcoded string; every value is derived from the
 * `createdAt` (or similar) timestamp passed in, evaluated against the real
 * current time at call time.
 */

export function minutesSince(isoTimestamp, now = new Date()) {
  if (!isoTimestamp) return null;
  const created = new Date(isoTimestamp).getTime();
  const diffMs = now.getTime() - created;
  return Math.max(0, diffMs / 60000);
}

/** "18 min ago" / "2 hr 4 min ago" / "just now" */
export function formatRelativeTime(isoTimestamp, now = new Date()) {
  const mins = minutesSince(isoTimestamp, now);
  if (mins === null) return '—';
  if (mins < 1) return 'just now';
  if (mins < 60) return `${Math.floor(mins)} min ago`;
  const hrs = Math.floor(mins / 60);
  const remMins = Math.floor(mins % 60);
  return remMins > 0 ? `${hrs} hr ${remMins} min ago` : `${hrs} hr ago`;
}

/** "00:18:32" stopwatch style, for a more precise elapsed display. */
export function formatStopwatch(isoTimestamp, now = new Date()) {
  if (!isoTimestamp) return '00:00:00';
  const totalSeconds = Math.max(0, Math.floor((now.getTime() - new Date(isoTimestamp).getTime()) / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function formatDurationMin(min) {
  if (min === null || min === undefined || Number.isNaN(min)) return '—';
  const rounded = Math.round(min);
  if (rounded < 60) return `${rounded} min`;
  const hrs = Math.floor(rounded / 60);
  const rem = rounded % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
}

/** "10:14 AM" — clock-time display for message/request timestamps. */
export function formatClockTime(isoTimestamp) {
  if (!isoTimestamp) return '—';
  return new Date(isoTimestamp).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}
