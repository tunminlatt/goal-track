export const DAY_MS = 24 * 60 * 60 * 1000;

export function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey() {
  return toKey(new Date());
}

export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key, n) {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

export function diffDays(a, b) {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / DAY_MS);
}

export function startOfWeek(key) {
  return addDays(key, -parseKey(key).getDay());
}

const MY_MONTHS = ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'];
const MY_DAYS = ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ'];
const MY_DAYS_SHORT = ['နွေ', 'လာ', 'အင်း', 'ဟူး', 'ကြာ', 'သော', 'စနေ'];

export function formatDateLong(key) {
  const d = parseKey(key);
  return `${MY_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function formatDateShort(key) {
  const d = parseKey(key);
  return `${MY_MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function formatRange(start, end) {
  const a = parseKey(start);
  const b = parseKey(end);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${MY_MONTHS[a.getMonth()]} ${a.getDate()} – ${b.getDate()}`;
  }
  return `${formatDateShort(start)} – ${formatDateShort(end)}`;
}

export function weekdayName(key) {
  return MY_DAYS[parseKey(key).getDay()];
}

export function weekdayShort(key) {
  return MY_DAYS_SHORT[parseKey(key).getDay()];
}
