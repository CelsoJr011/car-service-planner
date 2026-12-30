import {
  serviceStatus, sortByUrgency, averageKmPerDay, estimateCurrentKm, forecastCosts,
  spentLastYear, validateReading, validateService, parseDate, toIsoDate, intervalUsed,
} from './rules.js';
import { SERVICE_ITEMS, buildSampleData } from './sample-data.js';
import { LANGUAGES, detectLanguage, saveLanguage, translate } from './i18n.js';
import { drawIn, fadeSwap } from './motion.js';

const STORAGE_KEY = 'car-service-planner:data';

let lang = detectLanguage();
let data = loadData();

// Kept for a few seconds after "Start empty", so the undo button can bring it back.
let undoSnapshot = null;

// Form messages are stored as keys + params, not as text, so they can be
// redrawn in the new language when the user switches.
const messages = { service: null, reading: null, footer: null };

const t = (key, params) => translate(lang, key, params);
const locale = () => LANGUAGES[lang].locale;

// --- persistence -------------------------------------------------------------

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn('Could not read saved data, using the sample.', err);
  }
  return buildSampleData();
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    document.getElementById('storage-error').hidden = true;
  } catch {
    // Private mode or full storage: the app keeps working in memory and says so.
    document.getElementById('storage-error').hidden = false;
  }
}

// --- formatting ----------------------------------------------------------------

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text);
  return div.innerHTML;
}

// \u00a0 keeps the number and "km" on the same line
const formatKm = (km) => `${Math.round(km).toLocaleString(locale())}\u00a0km`;

// Prices stay in reais in every language (the car is in Brazil), only the
// number format changes: R$ 1.290 in PT, R$1,290 in EN, 1 290 R$ in FR.
const formatMoney = (value) => new Intl.NumberFormat(locale(), {
  style: 'currency', currency: 'BRL', maximumFractionDigits: 0,
}).format(value);

const formatDate = (iso) => new Intl.DateTimeFormat(locale(), {
  day: 'numeric', month: 'short', year: 'numeric',
}).format(parseDate(iso));

const formatMonth = (yyyyMm, style = 'short') => new Intl.DateTimeFormat(locale(), {
  month: style, year: style === 'long' ? 'numeric' : '2-digit',
}).format(parseDate(`${yyyyMm}-01`));

const itemName = (id) => t(`item.${id}`);

function describeInterval(interval) {
  if (interval.km !== null && interval.months !== null) {
    return t('interval.both', { km: formatKm(interval.km), months: interval.months });
  }
  if (interval.km !== null) return t('interval.km', { km: formatKm(interval.km) });
  return t('interval.time', { months: interval.months });
}

function describeDays(days) {
  if (days === 0) return t('left.today');
  if (days === 1) return t('left.day');
  if (days === -1) return t('left.dayLate');
  if (days < 0) return t('left.daysLate', { n: Math.abs(days) });
  return t('left.days', { n: days });
}

// Accepts "62400", "62.400" and "62,400": people type km the way their
// dashboard shows it. Cost accepts a decimal comma too.
function parseKm(text) {
  const clean = String(text).trim().replace(/[.,\s]/g, '');
  return /^\d+$/.test(clean) ? Number(clean) : NaN;
}

function parseCost(text) {
  const clean = String(text).trim().replace(/\s/g, '').replace(',', '.');
  return clean === '' ? NaN : Number(clean);
}

// --- static texts --------------------------------------------------------------

function applyStaticTranslations() {
  document.documentElement.lang = locale();
  document.title = t('page.title');
  document.querySelector('meta[name="description"]').content = t('page.description');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  });
}

// --- rendering -----------------------------------------------------------------

function currentStatuses() {
  const options = { severeUse: data.severeUse };
  return sortByUrgency(SERVICE_ITEMS.map((item) => serviceStatus(item, data.services, data.readings, options)));
}

function renderStats(forecast) {
  const km = estimateCurrentKm(data.readings);
  const perDay = averageKmPerDay(data.readings);

  document.getElementById('car-name').textContent = data.car.name;
  document.getElementById('stat-km').textContent = km === null ? '0\u00a0km' : formatKm(km);

  const avg = document.getElementById('stat-avg');
  avg.textContent = perDay === null ? t('car.noAverage') : t('car.perDay', { km: formatKm(perDay) });
  avg.classList.toggle('stats__note', perDay === null);

  document.getElementById('stat-spent').textContent = formatMoney(spentLastYear(data.services));
  document.getElementById('stat-forecast').textContent = formatMoney(forecast.total);
  document.getElementById('severe-use').checked = data.severeUse;
}

function nextDueCell(s) {
  if (s.status === 'unknown') return `<span class="muted">${t('next.unknown')}</span>`;
  const when = s.dueDate ? formatDate(s.dueDate) : t('next.byKm', { km: formatKm(s.dueKm) });
  const why = s.status === 'overdue' ? t(`late.${s.trigger}`) : t(`trigger.${s.trigger}`);
  return `${when}<span class="sub">${why}</span>`;
}

function leftCell(s) {
  if (s.status === 'unknown') return '';
  const parts = [];
  if (s.kmLeft !== null) {
    parts.push(s.kmLeft < 0 ? t('left.kmOver', { km: formatKm(-s.kmLeft) }) : t('left.km', { km: formatKm(s.kmLeft) }));
  }
  if (s.daysLeft !== null) parts.push(describeDays(s.daysLeft));
  return parts.map((p, i) => (i === 0 ? p : `<span class="sub">${p}</span>`)).join('');
}

function renderLedger(statuses) {
  const tbody = document.getElementById('ledger-rows');
  const empty = data.readings.length === 0;

  document.getElementById('ledger-empty').hidden = !empty;
  document.querySelector('.ledger__panel').hidden = empty;
  if (empty) {
    document.getElementById('ledger-counts').textContent = '';
    return;
  }

  const count = (status) => statuses.filter((s) => s.status === status).length;
  document.getElementById('ledger-counts').textContent = t('ledger.counts', {
    overdue: count('overdue'), soon: count('soon'), unknown: count('unknown'),
  });

  tbody.innerHTML = statuses.map((s, index) => {
    const used = intervalUsed(s);
    const name = itemName(s.itemId);
    return `
      <tr class="row row--${s.status}">
        <th scope="row" data-label="${t('ledger.service')}">
          ${escapeHtml(name)}
          <span class="wear" role="img" title="${t('ledger.used', { n: Math.round(used * 100) })}" aria-label="${t('ledger.used', { n: Math.round(used * 100) })}">
            <span class="wear__fill" style="--used: ${used.toFixed(3)}; --i: ${index}"></span>
          </span>
        </th>
        <td data-label="${t('ledger.interval')}"><span class="v">${describeInterval(s.interval)}</span></td>
        <td data-label="${t('ledger.last')}"><span class="v">${s.last
          ? `${formatDate(s.last.date)}<span class="sub">${t('last.at', { km: formatKm(s.last.km) })}</span>`
          : `<span class="muted">${t('last.none')}</span>`}</span></td>
        <td data-label="${t('ledger.next')}"><span class="v">${nextDueCell(s)}</span></td>
        <td class="num" data-label="${t('ledger.left')}"><span class="v">${leftCell(s)}</span></td>
        <td data-label="${t('ledger.status')}"><span class="v status status--${s.status}">${t(`status.${s.status}`)}</span></td>
        <td class="row__action">
          <button type="button" class="btn btn--small" data-log="${s.itemId}" aria-label="${escapeHtml(t('ledger.logLabel', { item: name }))}">${t('ledger.log')}</button>
        </td>
      </tr>`;
  }).join('');
}

function renderForecast(forecast) {
  const box = document.getElementById('forecast-body');

  if (data.readings.length === 0) {
    box.innerHTML = `<p class="empty-line">${t('forecast.empty')}</p>`;
    return;
  }

  // Bars drawn for this data, no chart library. Baseline at zero, the top
  // gridline is the busiest month, so the two labels give the scale.
  const busiest = [...forecast.buckets].sort((a, b) => b.cost - a.cost)[0];
  const max = Math.max(busiest.cost, 1);
  const width = 480;
  const height = 200;
  const top = 24;
  const barW = 22;
  const step = width / forecast.buckets.length;
  const bars = forecast.buckets.map((b, i) => {
    const h = Math.round((b.cost / max) * (height - top));
    const x = Math.round(i * step + (step - barW) / 2);
    const css = b === busiest && b.cost > 0 ? 'bar bar--top' : 'bar';
    return `
      <g>
        <title>${escapeHtml(t('forecast.monthItems', { month: formatMonth(b.month, 'long'), items: b.items.map(itemName).join(', ') || formatMoney(0) }))}</title>
        <rect class="${css}" x="${x}" y="${height - h}" width="${barW}" height="${h}" rx="4" style="--i: ${i}"></rect>
      </g>`;
  }).join('');

  // Month labels live in HTML, not in the SVG, so they keep their real size
  // when the chart shrinks on a phone. The year only shows when it changes.
  const labels = forecast.buckets.map((b, i) => {
    const showYear = i === 0 || b.month.endsWith('-01');
    const month = new Intl.DateTimeFormat(locale(), { month: 'short' }).format(parseDate(`${b.month}-01`));
    return `<span class="${i % 2 ? 'odd' : ''}">${month}${showYear ? `<span class="sub">${b.month.slice(0, 4)}</span>` : ''}</span>`;
  }).join('');

  const rows = forecast.buckets
    .filter((b) => b.cost > 0)
    .map((b) => `
      <tr>
        <th scope="row">${formatMonth(b.month, 'long')}</th>
        <td>${b.items.map(itemName).join(', ')}</td>
        <td class="num">${formatMoney(b.cost)}</td>
      </tr>`).join('');

  box.innerHTML = `
    <figure class="chart">
      <div class="chart__plot">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${t('forecast.chart')}" class="chart__svg">
          <line class="grid" x1="0" x2="${width}" y1="${height}" y2="${height}"></line>
          <line class="grid" x1="0" x2="${width}" y1="${(height - top) / 2 + top}" y2="${(height - top) / 2 + top}"></line>
          <line class="grid" x1="0" x2="${width}" y1="${top}" y2="${top}"></line>
          ${bars}
        </svg>
        <span class="chart__value" style="top: ${(top / height) * 100}%">${formatMoney(max)}</span>
        <span class="chart__value" style="top: ${(((height - top) / 2 + top) / height) * 100}%">${formatMoney(max / 2)}</span>
      </div>
      <div class="chart__months" aria-hidden="true">${labels}</div>
      <figcaption>${t('forecast.busiest', { month: formatMonth(busiest.month, 'long'), cost: formatMoney(busiest.cost) })}</figcaption>
    </figure>
    <table class="table months">
      <tbody>${rows}</tbody>
      <tfoot><tr><th scope="row">${t('forecast.total')}</th><td></td><td class="num">${formatMoney(forecast.total)}</td></tr></tfoot>
    </table>
    ${forecast.skipped.length ? `<p class="empty-line">${t('forecast.skipped', { items: forecast.skipped.map(itemName).join(', ') })}</p>` : ''}`;
}

function renderHistory() {
  const sorted = [...data.services].sort((a, b) => parseDate(b.date) - parseDate(a.date));
  const empty = sorted.length === 0;

  document.getElementById('history-empty').hidden = !empty;
  document.querySelector('.history__table').hidden = empty;
  document.getElementById('history-total').textContent = empty
    ? ''
    : t('history.total', { cost: formatMoney(sorted.reduce((sum, s) => sum + s.cost, 0)) });

  document.getElementById('history-rows').innerHTML = sorted.map((s) => `
    <tr>
      <td data-label="${t('history.date')}">${formatDate(s.date)}</td>
      <th scope="row" data-label="${t('history.service')}">${escapeHtml(itemName(s.itemId))}</th>
      <td class="num" data-label="${t('history.km')}">${formatKm(s.km)}</td>
      <td class="num" data-label="${t('history.cost')}">${formatMoney(s.cost)}</td>
    </tr>`).join('');
}

function renderItemOptions() {
  const select = document.getElementById('service-item');
  const current = select.value;
  select.innerHTML = SERVICE_ITEMS
    .map((item) => `<option value="${item.id}">${escapeHtml(itemName(item.id))}</option>`)
    .join('');
  if (current) select.value = current;
}

function renderMessages() {
  for (const [form, msg] of Object.entries(messages)) {
    const el = document.getElementById(`${form}-msg`);
    el.className = `form__msg${msg ? ` form__msg--${msg.type}` : ''}`;
    el.textContent = msg ? t(msg.key, msg.paramsFn ? msg.paramsFn() : {}) : '';
    if (form === 'footer' && msg?.undo) {
      const undo = document.createElement('button');
      undo.type = 'button';
      undo.className = 'link-btn';
      undo.id = 'undo-clear';
      undo.textContent = t('footer.undo');
      el.append(' ', undo);
    }
  }
}

// Dates start on today: most entries are logged the same day, and it keeps
// the browser's own date format hint (always mm/dd/yyyy here) out of sight.
function prefillDates() {
  for (const id of ['service-date', 'reading-date']) {
    const input = document.getElementById(id);
    if (!input.value) input.value = toIsoDate(new Date());
  }
}

// animate: false on a language switch, so only the words change and the bars
// don't replay every time someone clicks EN / PT / FR.
function renderAll({ animate = true } = {}) {
  applyStaticTranslations();
  const forecast = forecastCosts(SERVICE_ITEMS, data.services, data.readings, { severeUse: data.severeUse });
  renderStats(forecast);
  renderLedger(currentStatuses());
  renderForecast(forecast);
  renderHistory();
  renderItemOptions();
  renderMessages();
  prefillDates();
  if (animate) {
    drawIn(document.querySelector('.ledger__panel'));
    drawIn(document.getElementById('forecast-body'));
  }
}

// --- events ----------------------------------------------------------------------

function setMessage(form, key, type, paramsFn) {
  messages[form] = { key, type, paramsFn };
}

document.querySelectorAll('[data-lang]').forEach((button) => {
  button.addEventListener('click', () => {
    lang = button.dataset.lang;
    saveLanguage(lang);
    fadeSwap(document.querySelector('main'), () => renderAll({ animate: false }));
  });
});

document.getElementById('severe-use').addEventListener('change', (event) => {
  data.severeUse = event.target.checked;
  saveData();
  renderAll();
});

// "Log it" on a row fills the form with that service and today's estimate,
// so most of the time only the cost is left to type.
document.getElementById('ledger-rows').addEventListener('click', (event) => {
  const button = event.target.closest('[data-log]');
  if (!button) return;

  document.getElementById('service-item').value = button.dataset.log;
  document.getElementById('service-date').value = toIsoDate(new Date());
  const km = estimateCurrentKm(data.readings);
  document.getElementById('service-km').value = km ?? '';
  const cost = document.getElementById('service-cost');
  cost.value = '';
  cost.focus();
  document.getElementById('service-form').scrollIntoView({ block: 'center' });
});

document.getElementById('empty-action').addEventListener('click', () => {
  document.getElementById('reading-km').focus();
});

document.getElementById('service-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const entry = {
    itemId: form.itemId.value,
    date: form.date.value,
    km: parseKm(form.km.value),
    cost: parseCost(form.cost.value),
  };

  const error = validateService(entry, SERVICE_ITEMS, data.services, data.readings);
  if (error) {
    setMessage('service', `error.${error}`, 'error');
    renderMessages();
    // send the cursor to the field that has the problem
    const field = { invalidDate: 'date', futureDate: 'date', invalidKm: 'km', kmGoesBack: 'km', invalidCost: 'cost' }[error];
    if (field) form[field].focus();
    return;
  }

  data.services.push(entry);
  // A service is also an odometer reading: the km was on the dashboard that day.
  if (!validateReading({ date: entry.date, km: entry.km }, data.readings)) {
    data.readings.push({ date: entry.date, km: entry.km });
  }
  saveData();
  form.reset();
  setMessage('service', 'service.saved', 'success', () => ({ item: itemName(entry.itemId), km: formatKm(entry.km) }));
  renderAll();
});

document.getElementById('reading-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const reading = { date: form.date.value, km: parseKm(form.km.value) };

  const error = validateReading(reading, data.readings);
  if (error) {
    setMessage('reading', `error.${error}`, 'error');
    renderMessages();
    form[error === 'invalidKm' || error === 'kmGoesBack' ? 'km' : 'date'].focus();
    return;
  }

  data.readings.push(reading);
  saveData();
  form.reset();
  setMessage('reading', 'reading.saved', 'success', () => ({ km: formatKm(reading.km), date: formatDate(reading.date) }));
  renderAll();
});

document.getElementById('reset-data').addEventListener('click', () => {
  data = buildSampleData();
  undoSnapshot = null;
  messages.service = messages.reading = messages.footer = null;
  saveData();
  renderAll();
});

// Clearing is destructive, so instead of a confirm() popup there's an undo
// button for as long as the page stays open.
document.getElementById('clear-data').addEventListener('click', () => {
  undoSnapshot = structuredClone(data);
  data = { car: data.car, severeUse: data.severeUse, readings: [], services: [] };
  messages.footer = { key: 'footer.cleared', type: 'success', undo: true };
  saveData();
  renderAll();
});

document.getElementById('footer-msg').addEventListener('click', (event) => {
  if (event.target.id !== 'undo-clear' || !undoSnapshot) return;
  data = undoSnapshot;
  undoSnapshot = null;
  messages.footer = null;
  saveData();
  renderAll();
});

renderAll();
