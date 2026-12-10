// Follow-up timer rules (R6): green < 24h, amber 24–48h, red > 48h.

export type FollowUpStatus = 'green' | 'amber' | 'red';

export const HOUR = 60 * 60 * 1000;

export function hoursSince(ts: number, now = Date.now()) {
  return Math.max(0, (now - ts) / HOUR);
}

export function followUpStatus(lastContactedAt: number, now = Date.now()): FollowUpStatus {
  const h = hoursSince(lastContactedAt, now);
  if (h < 24) return 'green';
  if (h <= 48) return 'amber';
  return 'red';
}

export const FOLLOW_UP_COLORS: Record<FollowUpStatus, string> = {
  green: '#34C759',
  amber: '#FF9500',
  red: '#FF3B30',
};

export function formatAgo(ts: number, now = Date.now()) {
  const h = hoursSince(ts, now);
  if (h < 1) {
    const m = Math.floor(h * 60);
    return m <= 0 ? 'just now' : `${m}m ago`;
  }
  if (h < 48) return `${Math.floor(h)}h ago`;
  return `${Math.floor(h / 24)}d ${Math.floor(h % 24)}h ago`;
}

export function formatTimestamp(ts: number) {
  const d = new Date(ts);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
