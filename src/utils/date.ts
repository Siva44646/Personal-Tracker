export function toDateStr(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateStr(): string {
  return toDateStr(new Date());
}

export function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function addDays(dateStr: string, days: number): string {
  const dt = parseDateStr(dateStr);
  dt.setDate(dt.getDate() + days);
  return toDateStr(dt);
}

export function diffDays(startStr: string, endStr: string): number {
  const start = parseDateStr(startStr);
  const end = parseDateStr(endStr);
  const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((utcEnd - utcStart) / 86_400_000);
}

export function formatDisplayDate(dateStr: string): string {
  const dt = parseDateStr(dateStr);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  const dt = parseDateStr(dateStr);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatWeekdayShort(dateStr: string): string {
  const dt = parseDateStr(dateStr);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
  });
}

export function formatTime12h(time24: string): string {
  const [hRaw, mRaw] = time24.split(':');
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatDuration(minutes: number): string {
  if (!minutes || minutes <= 0) return '—';
  if (minutes < 60) return `${minutes} min`;
  const hrs = minutes / 60;
  if (Number.isInteger(hrs)) {
    return hrs === 1 ? '1 hour' : `${hrs} hours`;
  }
  if (minutes % 30 === 0) {
    return `${hrs} hours`;
  }
  const wholeHrs = Math.floor(minutes / 60);
  const remMins = minutes % 60;
  return `${wholeHrs}h ${remMins}m`;
}

export interface JourneyDayInfo {
  rawDay: number;
  currentDay: number; // 0 if before start, clamped to targetDays if after
  targetDays: number;
  isBeforeStart: boolean;
  daysUntilStart: number;
  isAfterEnd: boolean;
  daysRemaining: number;
  endDate: string;
  journeyDates: string[];
}

export function getJourneyDayInfo(
  startDate: string,
  targetDays: number,
  referenceDate: string
): JourneyDayInfo {
  const safeTarget = Math.max(1, Math.floor(targetDays));
  const rawDay = diffDays(startDate, referenceDate) + 1;
  const isBeforeStart = rawDay < 1;
  const isAfterEnd = rawDay > safeTarget;
  const currentDay = isBeforeStart ? 0 : Math.min(rawDay, safeTarget);
  const daysUntilStart = isBeforeStart ? 1 - rawDay : 0;
  const daysRemaining = isBeforeStart ? safeTarget : Math.max(0, safeTarget - rawDay);
  const endDate = addDays(startDate, safeTarget - 1);
  const journeyDates: string[] = [];
  for (let i = 0; i < safeTarget; i += 1) {
    journeyDates.push(addDays(startDate, i));
  }

  return {
    rawDay,
    currentDay,
    targetDays: safeTarget,
    isBeforeStart,
    daysUntilStart,
    isAfterEnd,
    daysRemaining,
    endDate,
    journeyDates,
  };
}
