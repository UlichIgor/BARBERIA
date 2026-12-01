export const OPEN_MINUTES = 10 * 60;
export const STEP_MINUTES = 30;
export const WEEKDAY_CLOSE_MINUTES = 19 * 60;
export const SATURDAY_CLOSE_MINUTES = 15 * 60;

// date is a local calendar date in YYYY-MM-DD format.
export function dayHours(date) {
  if (typeof date !== 'string' || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)) return 0;
  const [year, month, day] = date.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) return 0;
  const weekday = parsed.getUTCDay();
  if (weekday >= 1 && weekday <= 5) return WEEKDAY_CLOSE_MINUTES;
  if (weekday === 6) return SATURDAY_CLOSE_MINUTES;
  return 0;
}

export function createStartTimes(date, durationMinutes = 30) {
  const close = dayHours(date);
  if (!close || !Number.isInteger(durationMinutes) || durationMinutes <= 0) return [];
  const times = [];
  for (let start = OPEN_MINUTES; start + durationMinutes <= close; start += STEP_MINUTES) {
    times.push(`${String(Math.floor(start / 60)).padStart(2, '0')}:${String(start % 60).padStart(2, '0')}`);
  }
  return times;
}
