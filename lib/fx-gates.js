export function malaysiaToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date()); // YYYY-MM-DD
}

export function fxAgeDays(rateDate, today = malaysiaToday()) {
  const a = Date.parse(rateDate + 'T00:00:00Z');
  const b = Date.parse(today + 'T00:00:00Z');
  return Math.round((b - a) / 86400000);
}

export function fxGate(rateDate) {
  if (!rateDate) return { ok: false, status: 'FX_MISSING', age_days: null, rate_date: null };
  const age_days = fxAgeDays(rateDate);
  if (age_days > 4) return { ok: false, status: 'FX_STALE', age_days, rate_date: rateDate };
  if (age_days > 2) return { ok: true, status: 'FX_WARNING', age_days, rate_date: rateDate };
  return { ok: true, status: 'FX_FRESH', age_days, rate_date: rateDate };
}