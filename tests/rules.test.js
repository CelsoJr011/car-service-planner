import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseDate, addMonths, averageKmPerDay, estimateCurrentKm, validateReading,
  intervalFor, serviceStatus, intervalUsed, sortByUrgency, validateService, forecastCosts, spentLastYear, toIsoDate,
} from '../js/rules.js';

// Fixed "today" so the tests don't depend on the day they run.
const today = '2026-06-15';

// 100 days, 4,000 km: exactly 40 km a day, easy to check by hand.
const readings = [
  { date: '2026-03-07', km: 50000 },
  { date: '2026-04-20', km: 51700 },
  { date: '2026-06-15', km: 54000 },
];

const oil = { id: 'oil', km: 10000, months: 12, severeKm: 5000, severeMonths: 6, cost: 300 };
const brakeFluid = { id: 'brake-fluid', km: null, months: 24, cost: 180 };
const plugs = { id: 'spark-plugs', km: 40000, months: null, cost: 220 };

test('reads date strings as local dates and refuses impossible ones', () => {
  assert.equal(parseDate('2026-03-10').getDate(), 10);
  assert.equal(parseDate('2026-02-31'), null);
  assert.equal(parseDate('10/03/2026'), null);
});

test('adding months sticks to the end of shorter months', () => {
  assert.equal(toIsoDate(addMonths('2026-01-31', 1)), '2026-02-28');
  assert.equal(toIsoDate(addMonths('2026-03-15', 12)), '2027-03-15');
});

test('km per day uses the first and last reading', () => {
  assert.equal(averageKmPerDay(readings), 40);
  assert.equal(averageKmPerDay([readings[0]]), null);
  // only 3 days apart: too short to mean anything
  assert.equal(averageKmPerDay([{ date: '2026-06-01', km: 1000 }, { date: '2026-06-04', km: 1300 }]), null);
});

test('estimates today\'s km from the last reading and the average', () => {
  assert.equal(estimateCurrentKm(readings, '2026-06-25'), 54400);
  assert.equal(estimateCurrentKm([], today), null);
});

test('refuses odometer readings that go back or sit in the future', () => {
  assert.equal(validateReading({ date: '2026-05-01', km: 51000 }, readings, today), 'kmGoesBack');
  assert.equal(validateReading({ date: '2026-05-01', km: 55000 }, readings, today), 'kmGoesBack');
  assert.equal(validateReading({ date: '2026-07-01', km: 56000 }, readings, today), 'futureDate');
  assert.equal(validateReading({ date: '2026-06-15', km: 54100 }, readings, today), 'sameDay');
  assert.equal(validateReading({ date: '2026-05-01', km: 52500 }, readings, today), null);
});

test('severe use swaps in the shorter interval', () => {
  assert.deepEqual(intervalFor(oil), { km: 10000, months: 12 });
  assert.deepEqual(intervalFor(oil, true), { km: 5000, months: 6 });
  // no severe schedule for this one, so nothing changes
  assert.deepEqual(intervalFor(brakeFluid, true), { km: null, months: 24 });
});

test('due by km when the km limit comes first', () => {
  const services = [{ itemId: 'oil', date: '2026-03-01', km: 45000, cost: 300 }];
  const s = serviceStatus(oil, services, readings, { today });

  // 55,000 km due, 54,000 now: 1,000 km left at 40 km/day = 25 days
  assert.equal(s.kmLeft, 1000);
  assert.equal(s.trigger, 'km');
  assert.equal(s.dueDate, '2026-07-10');
  assert.equal(s.status, 'soon');
});

test('due by time when the car barely moves', () => {
  const services = [{ itemId: 'oil', date: '2025-07-01', km: 52000, cost: 300 }];
  const s = serviceStatus(oil, services, readings, { today });

  // only 2,000 km driven, but the 12 months end on 2026-07-01
  assert.equal(s.trigger, 'time');
  assert.equal(s.dueDate, '2026-07-01');
  assert.equal(s.status, 'soon');
});

test('overdue says which limit was broken', () => {
  const byKm = serviceStatus(oil, [{ itemId: 'oil', date: '2026-02-01', km: 43000, cost: 300 }], readings, { today });
  assert.equal(byKm.status, 'overdue');
  assert.equal(byKm.trigger, 'km');

  const byTime = serviceStatus(brakeFluid, [{ itemId: 'brake-fluid', date: '2024-01-10', km: 20000, cost: 180 }], readings, { today });
  assert.equal(byTime.status, 'overdue');
  assert.equal(byTime.trigger, 'time');
});

test('no record means unknown, not ok', () => {
  assert.equal(serviceStatus(plugs, [], readings, { today }).status, 'unknown');
});

test('severe use can turn an ok item into an overdue one', () => {
  const services = [{ itemId: 'oil', date: '2026-01-10', km: 48000, cost: 300 }];
  assert.equal(serviceStatus(oil, services, readings, { today }).status, 'ok');
  assert.equal(serviceStatus(oil, services, readings, { today, severeUse: true }).status, 'overdue');
});

test('wear bar follows the limit that is further along', () => {
  const services = [{ itemId: 'oil', date: '2026-03-01', km: 45000, cost: 300 }];
  const s = serviceStatus(oil, services, readings, { today });
  // 9,000 of 10,000 km used, only 106 of 365 days: km wins
  assert.equal(intervalUsed(s, today), 0.9);
  // overdue never goes past a full bar
  const late = serviceStatus(oil, [{ itemId: 'oil', date: '2026-02-01', km: 43000, cost: 300 }], readings, { today });
  assert.equal(intervalUsed(late, today), 1);
  assert.equal(intervalUsed({ last: null }, today), 0);
});

test('sorts overdue first, then unknown, soon and ok', () => {
  const sorted = sortByUrgency([
    { itemId: 'a', status: 'ok', daysLeft: 10 },
    { itemId: 'b', status: 'soon', daysLeft: 20 },
    { itemId: 'c', status: 'soon', daysLeft: 5 },
    { itemId: 'd', status: 'unknown', daysLeft: null },
    { itemId: 'e', status: 'overdue', daysLeft: -3 },
  ]);
  assert.deepEqual(sorted.map((s) => s.itemId), ['e', 'd', 'c', 'b', 'a']);
});

test('refuses services with impossible km or dates', () => {
  const items = [oil];
  const services = [{ itemId: 'oil', date: '2026-03-01', km: 45000, cost: 300 }];
  const base = { itemId: 'oil', date: '2026-06-01', km: 53500, cost: 300 };

  assert.equal(validateService(base, items, services, readings, today), null);
  assert.equal(validateService({ ...base, km: 44000 }, items, services, readings, today), 'kmGoesBack');
  assert.equal(validateService({ ...base, date: '2026-08-01' }, items, services, readings, today), 'futureDate');
  assert.equal(validateService({ ...base, cost: -1 }, items, services, readings, today), 'invalidCost');
  assert.equal(validateService({ ...base, itemId: 'nope' }, items, services, readings, today), 'unknownItem');
});

test('forecast places each service in the month it should happen', () => {
  const services = [
    { itemId: 'oil', date: '2026-03-01', km: 45000, cost: 300 },
    { itemId: 'brake-fluid', date: '2025-09-20', km: 40000, cost: 180 },
  ];
  const f = forecastCosts([oil, brakeFluid], services, readings, { today, months: 12 });

  assert.equal(f.buckets.length, 12);
  assert.equal(f.buckets[0].month, '2026-06');
  // oil in July (by km), again after 10,000 km = 250 days, in March 2027
  assert.deepEqual(f.buckets.filter((b) => b.items.includes('oil')).map((b) => b.month), ['2026-07', '2027-03']);
  // brake fluid only every 24 months: September 2027 is out of range
  assert.equal(f.buckets.some((b) => b.items.includes('brake-fluid')), false);
  assert.equal(f.total, 600);
});

test('overdue and unknown items land in the current month', () => {
  const f = forecastCosts([plugs], [], readings, { today, months: 3 });
  assert.equal(f.buckets[0].cost, 220);
});

test('km-only items are skipped when there is no average yet', () => {
  const f = forecastCosts([plugs], [], [readings[0]], { today, months: 3 });
  assert.deepEqual(f.skipped, ['spark-plugs']);
  assert.equal(f.total, 0);
});

test('sums what was spent in the last 12 months', () => {
  const services = [
    { itemId: 'oil', date: '2025-06-10', km: 40000, cost: 280 }, // just over a year ago
    { itemId: 'oil', date: '2026-03-01', km: 45000, cost: 300 },
    { itemId: 'brake-fluid', date: '2025-09-20', km: 40000, cost: 180 },
  ];
  assert.equal(spentLastYear(services, today), 480);
});
