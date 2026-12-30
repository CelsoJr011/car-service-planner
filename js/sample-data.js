// Fictional car and history. The intervals are typical numbers for a small
// flex-fuel hatchback, picked for the demo: check your own owner's manual,
// every car is different.
//
// Dates are built relative to today. With fixed dates the demo would turn
// into a screen full of "overdue" a few months from now.

import { addDays, toIsoDate } from './rules.js';

function daysAgo(n) {
  return toIsoDate(addDays(new Date(), -n));
}

// km: normal interval, months: time limit (null when the manual only gives one
// of the two). severeKm / severeMonths: the shorter "severe use" schedule.
// cost: what I'd expect to pay at an independent workshop, in reais.
export const SERVICE_ITEMS = [
  { id: 'oil', km: 10000, months: 12, severeKm: 5000, severeMonths: 6, cost: 290 },
  { id: 'air-filter', km: 20000, months: 24, severeKm: 10000, severeMonths: 12, cost: 90 },
  { id: 'cabin-filter', km: 15000, months: 12, severeKm: 10000, severeMonths: 6, cost: 80 },
  { id: 'fuel-filter', km: 20000, months: 24, cost: 70 },
  { id: 'spark-plugs', km: 40000, months: null, cost: 220 },
  { id: 'brake-fluid', km: null, months: 24, cost: 180 },
  { id: 'coolant', km: 40000, months: 36, cost: 200 },
  { id: 'timing-belt', km: 60000, months: 48, cost: 650 },
  { id: 'tire-rotation', km: 10000, months: null, cost: 60 },
  { id: 'alignment', km: 10000, months: 12, cost: 150 },
];

export function buildSampleData() {
  return {
    car: { name: 'Hatch 1.0 flex 2017' },
    severeUse: false,
    readings: [
      { date: daysAgo(300), km: 51000 },
      { date: daysAgo(210), km: 54450 },
      { date: daysAgo(120), km: 57900 },
      { date: daysAgo(45), km: 60700 },
      { date: daysAgo(6), km: 62180 },
    ],
    // The cabin filter has no record on purpose: it shows the "no record" state.
    services: [
      { itemId: 'coolant', date: daysAgo(900), km: 27000, cost: 190 },
      { itemId: 'spark-plugs', date: daysAgo(820), km: 30000, cost: 210 },
      { itemId: 'brake-fluid', date: daysAgo(710), km: 38400, cost: 160 },
      { itemId: 'fuel-filter', date: daysAgo(700), km: 38700, cost: 65 },
      { itemId: 'oil', date: daysAgo(540), km: 40900, cost: 260 },
      { itemId: 'timing-belt', date: daysAgo(520), km: 41500, cost: 620 },
      { itemId: 'air-filter', date: daysAgo(400), km: 47800, cost: 85 },
      { itemId: 'oil', date: daysAgo(355), km: 49100, cost: 275 },
      { itemId: 'alignment', date: daysAgo(260), km: 52600, cost: 140 },
      { itemId: 'tire-rotation', date: daysAgo(230), km: 53300, cost: 60 },
      { itemId: 'oil', date: daysAgo(170), km: 55900, cost: 290 },
    ],
  };
}
