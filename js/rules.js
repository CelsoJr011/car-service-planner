// Service rules for the car. No DOM and no storage in here, so the same
// functions run in the browser and in the Node tests (npm test).

const DAY_MS = 24 * 60 * 60 * 1000;

// Defaults I picked for the demo. "Due soon" is the window where it's time
// to book the workshop, not an emergency yet.
export const DEFAULT_RULES = {
  soonKm: 1000,  // about a month of driving for this car
  soonDays: 30,
  minDaysForAverage: 14, // fewer days than this and the km/day average is just noise
};

// --- dates -----------------------------------------------------------------

// "2026-03-10" is read by JS as midnight UTC, which in Brazil (UTC-3) is
// still March 9th. Date-only strings are built as local dates instead.
export function parseDate(value) {
  if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  // new Date(2026, 1, 31) quietly becomes March 3rd, so check it didn't roll over
  if (date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

export function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysBetween(from, to) {
  return Math.round((parseDate(to) - parseDate(from)) / DAY_MS);
}

export function addDays(date, days) {
  const d = parseDate(date);
  d.setDate(d.getDate() + days);
  return d;
}

// "12 months after January 31st" has to land on the last day of the month
// when the target month is shorter, not spill over into the next one.
export function addMonths(date, months) {
  const d = parseDate(date);
  const target = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d.getDate(), lastDay));
  return target;
}

// --- odometer --------------------------------------------------------------

function byDate(a, b) {
  return parseDate(a.date) - parseDate(b.date);
}

// Average km per day from the odometer readings. It uses the first and the
// last reading only: a week of holiday trips in the middle shouldn't swing it.
export function averageKmPerDay(readings, rules = DEFAULT_RULES) {
  if (readings.length < 2) return null;

  const sorted = [...readings].sort(byDate);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const days = daysBetween(first.date, last.date);

  if (days < rules.minDaysForAverage) return null;
  return (last.km - first.km) / days;
}

// Nobody types the odometer every day, so "today's km" is the last reading
// plus the average for the days since then.
export function estimateCurrentKm(readings, today = new Date(), rules = DEFAULT_RULES) {
  if (readings.length === 0) return null;

  const last = [...readings].sort(byDate).at(-1);
  const perDay = averageKmPerDay(readings, rules);
  const daysSince = Math.max(0, daysBetween(last.date, today));

  if (perDay === null) return last.km;
  return Math.round(last.km + perDay * daysSince);
}

// An odometer only goes forward. A reading lower than an older one, or higher
// than a newer one, is a typo, and it would wreck the km/day average.
export function validateReading(reading, readings, today = new Date()) {
  const date = parseDate(reading.date);
  if (!date) return 'invalidDate';
  if (date > parseDate(today)) return 'futureDate';
  if (!Number.isInteger(reading.km) || reading.km < 0) return 'invalidKm';

  for (const other of readings) {
    const otherDate = parseDate(other.date);
    if (otherDate.getTime() === date.getTime()) return 'sameDay';
    if (otherDate < date && other.km > reading.km) return 'kmGoesBack';
    if (otherDate > date && other.km < reading.km) return 'kmGoesBack';
  }
  return null;
}

// --- services --------------------------------------------------------------

// Many owner's manuals have a second, shorter schedule for "severe use":
// short trips, heavy traffic, dirt roads, lots of idling. City driving in
// Campinas traffic usually fits that one.
export function intervalFor(item, severeUse = false) {
  if (severeUse && (item.severeKm || item.severeMonths)) {
    return { km: item.severeKm ?? item.km ?? null, months: item.severeMonths ?? item.months ?? null };
  }
  return { km: item.km ?? null, months: item.months ?? null };
}

export function lastServiceOf(itemId, services) {
  return services
    .filter((s) => s.itemId === itemId)
    .sort(byDate)
    .at(-1) ?? null;
}

// The heart of the app: a service is due by km OR by time, whichever comes
// first. Oil that only did 4,000 km still needs changing after a year,
// because it ages in the engine even when the car barely moves.
export function serviceStatus(item, services, readings, options = {}) {
  const { today = new Date(), severeUse = false, rules = DEFAULT_RULES } = options;
  const interval = intervalFor(item, severeUse);
  const last = lastServiceOf(item.id, services);
  const currentKm = estimateCurrentKm(readings, today, rules);
  const perDay = averageKmPerDay(readings, rules);

  // Never done (or done before I started keeping records): the only honest
  // answer is "check it", there's nothing to count from.
  if (!last) {
    return { itemId: item.id, status: 'unknown', interval, last: null };
  }

  const dueKm = interval.km !== null ? last.km + interval.km : null;
  const dueDateByTime = interval.months !== null ? addMonths(last.date, interval.months) : null;

  const kmLeft = dueKm !== null && currentKm !== null ? dueKm - currentKm : null;
  const daysLeftByTime = dueDateByTime ? daysBetween(today, dueDateByTime) : null;

  // Turn the km left into a date, so both limits can be compared on the same scale.
  let dueDateByKm = null;
  if (kmLeft !== null && perDay) {
    dueDateByKm = addDays(today, Math.floor(kmLeft / perDay));
  }

  let dueDate = dueDateByTime;
  let trigger = 'time';
  if (dueDateByKm && (!dueDateByTime || dueDateByKm < dueDateByTime)) {
    dueDate = dueDateByKm;
    trigger = 'km';
  }
  // km-only item and no average yet: no date, but the km still count
  if (!dueDate && kmLeft !== null) trigger = 'km';

  const daysLeft = dueDate ? daysBetween(today, dueDate) : null;

  let status = 'ok';
  const overdueByKm = kmLeft !== null && kmLeft < 0;
  const overdueByTime = daysLeftByTime !== null && daysLeftByTime < 0;

  if (overdueByKm || overdueByTime) {
    status = 'overdue';
    // When it's late, say which limit was actually broken
    trigger = overdueByKm && !overdueByTime ? 'km' : overdueByTime && !overdueByKm ? 'time' : trigger;
  } else if ((kmLeft !== null && kmLeft <= rules.soonKm) || (daysLeft !== null && daysLeft <= rules.soonDays)) {
    status = 'soon';
  }

  return {
    itemId: item.id,
    status,
    trigger,
    interval,
    last,
    dueKm,
    kmLeft,
    dueDate: dueDate ? toIsoDate(dueDate) : null,
    daysLeft,
  };
}

// How much of the interval is already gone, from 0 to 1, for the wear bar on
// the screen. Same idea as the due date: whichever limit is further along wins.
export function intervalUsed(status, today = new Date()) {
  if (!status.last) return 0;

  const shares = [];
  if (status.interval.km && status.kmLeft !== null) {
    shares.push(1 - status.kmLeft / status.interval.km);
  }
  if (status.interval.months) {
    const total = daysBetween(status.last.date, addMonths(status.last.date, status.interval.months));
    shares.push(daysBetween(status.last.date, today) / total);
  }
  return Math.min(1, Math.max(0, ...shares));
}

// Sort for the ledger: what needs attention first. Inside a group, the one
// with the closest date goes on top.
const STATUS_ORDER = { overdue: 0, unknown: 1, soon: 2, ok: 3 };

export function sortByUrgency(statuses) {
  return [...statuses].sort((a, b) => {
    const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (byStatus !== 0) return byStatus;
    return (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity);
  });
}

// A service logged with fewer km than an earlier service, or with a date in
// the future, is almost always a typo, so it's refused before it's saved.
export function validateService(entry, items, services, readings, today = new Date()) {
  if (!items.some((item) => item.id === entry.itemId)) return 'unknownItem';

  const date = parseDate(entry.date);
  if (!date) return 'invalidDate';
  if (date > parseDate(today)) return 'futureDate';
  if (!Number.isInteger(entry.km) || entry.km < 0) return 'invalidKm';
  if (!Number.isFinite(entry.cost) || entry.cost < 0) return 'invalidCost';

  const earlierWithMoreKm = [...services, ...readings].some(
    (other) => parseDate(other.date) < date && other.km > entry.km,
  );
  if (earlierWithMoreKm) return 'kmGoesBack';
  return null;
}

// --- forecast --------------------------------------------------------------

function monthKey(date) {
  return toIsoDate(date).slice(0, 7);
}

// Rough cost plan for the next months: walk each item forward, interval by
// interval, using the km/day average to know when the km limit will hit.
// It's an estimate for budgeting, not a promise, and the screen says so.
export function forecastCosts(items, services, readings, options = {}) {
  const { today = new Date(), severeUse = false, months = 12, rules = DEFAULT_RULES } = options;
  const start = new Date(parseDate(today).getFullYear(), parseDate(today).getMonth(), 1);
  const end = addMonths(start, months);
  const perDay = averageKmPerDay(readings, rules);

  const buckets = [];
  for (let i = 0; i < months; i++) {
    buckets.push({ month: monthKey(addMonths(start, i)), cost: 0, items: [] });
  }
  const bucketOf = (date) => buckets.find((b) => b.month === monthKey(date));

  const skipped = [];

  for (const item of items) {
    const interval = intervalFor(item, severeUse);
    const status = serviceStatus(item, services, readings, { today, severeUse, rules });

    // A km-only item can't be placed on a calendar without a km/day average.
    if (interval.months === null && !perDay) {
      skipped.push(item.id);
      continue;
    }

    // Overdue or unknown: it should be done now, so it goes in this month.
    let next = status.status === 'overdue' || status.status === 'unknown' || !status.dueDate
      ? parseDate(today)
      : parseDate(status.dueDate);

    // Safety net so a weird interval (0 km, 0 months) can't loop forever.
    let guard = 0;
    while (next < end && guard < 50) {
      bucketOf(next).cost += item.cost;
      bucketOf(next).items.push(item.id);

      const byTime = interval.months !== null ? addMonths(next, interval.months) : null;
      const byKm = interval.km !== null && perDay ? addDays(next, Math.max(1, Math.floor(interval.km / perDay))) : null;
      next = [byTime, byKm].filter(Boolean).sort((a, b) => a - b)[0];
      if (!next) break;
      guard += 1;
    }
  }

  const total = buckets.reduce((sum, b) => sum + b.cost, 0);
  return { buckets, total, skipped };
}

// Total spent in the last 12 months, from the service history.
export function spentLastYear(services, today = new Date()) {
  const from = addMonths(today, -12);
  return services
    .filter((s) => parseDate(s.date) > from && parseDate(s.date) <= parseDate(today))
    .reduce((sum, s) => sum + s.cost, 0);
}
