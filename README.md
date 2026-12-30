<h1 align="center">🔧 Car Service Planner</h1>

<p align="center">
  Maintenance planner for one car: every service is due <strong>by km or by time, whichever comes first</strong>.<br>
  Plain HTML, CSS and JavaScript. No frameworks, no back-end.
</p>

<p align="center">
  <a href="https://celsojr011.github.io/car-service-planner/"><img src="https://img.shields.io/badge/Live%20demo-GitHub%20Pages-c8102e?style=for-the-badge&logo=github" alt="Live demo"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Tests-node%3Atest-339933?style=flat&logo=nodedotjs&logoColor=white" alt="Node test runner">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat" alt="MIT License">
</p>

---

## Why I built this

I like cars, and I'm the kind of person who keeps the workshop receipts in the glove box. The problem is that receipts don't tell you what's next. The sticker on the windshield says "next oil change at 65,000 km", but nobody remembers that the brake fluid goes by time only, or that the oil also expires after a year even if the car barely moved.

At work I deal with expiry dates and limits all day (I work in operations at a medicine distribution center), so I wanted the same thing for the car: one screen that says what's late, what's coming and how much it will cost, with the reason for each line.

> ⚠️ The car, the service history and the prices are **fictional**. The intervals are typical numbers for a small flex-fuel hatchback, not taken from any manual. Check your own.

---

## Features

**Service ledger**
- One row per service: interval, last time it was done, next due date, km and days left
- Status: overdue, due soon, OK or no record, with the most urgent on top
- Says which limit decides each line ("km comes first" or "time comes first"), and which one was broken when it's late
- A wear bar under each service shows how much of the interval is already gone
- "Log it" on a row fills the service form with today's date and today's estimated km

**Severe use switch**
- Many owner's manuals have a shorter schedule for short trips, heavy traffic or dirt roads
- One switch swaps the whole ledger and forecast to those intervals

**12-month forecast**
- Bar chart of the estimated cost per month, plus a table with what falls in each month
- Total for the next 12 months and what was spent in the last 12

**Logging**
- Log a service (item, date, km, cost) and odometer readings
- Refuses typos that would break the math: km lower than an older record, dates in the future, two readings on the same day

**Three languages: 🇺🇸 EN · 🇧🇷 PT · 🇫🇷 FR**
- Buttons in the top bar switch the whole screen, including the generated texts and the service names
- The choice is remembered; on the first visit the app follows the browser language

**Other**
- Data saved in the browser (`localStorage`), with a warning if the browser blocks it
- Empty states, and a "Start empty" button with undo
- Responsive: on a phone the ledger turns into one block per service
- A sports car silhouette in the background that drives in as you scroll down, plus bars that grow into place and sections that fade in (all turned off when the system asks for reduced motion)
- 23 unit tests for the rules and the translations

---

## How it works

### 1. Km per day

Nobody types the odometer every day, so the app estimates it. It takes the **first and the last reading** and divides the km by the days between them. I didn't use the readings in the middle on purpose: one week of road trip shouldn't change the average for the whole year. With fewer than 14 days between readings there is no average yet, because it would just be noise.

Today's km = last reading + average × days since that reading.

### 2. Due by km or by time

Each service has a km interval, a time interval, or both:

| Service | Interval in the demo |
|---|---|
| Engine oil and filter | 10,000 km or 12 months (severe: 5,000 km or 6 months) |
| Brake fluid | every 24 months (time only) |
| Spark plugs | every 40,000 km (km only) |
| ... | 10 services in total, see `js/sample-data.js` |

For each one the app calculates two dates:

1. **By time:** last service date + the months. I had to handle "January 31st + 1 month", which should be February 28th and not March 3rd (that's what plain JavaScript does).
2. **By km:** km left ÷ km per day, added to today.

The one that comes first is the due date. Example from the tests, at 40 km a day:

```
Oil changed on 2026-03-01 at 45,000 km. Today: 2026-06-15, 54,000 km.

By km:   due at 55,000 km, 1,000 km left / 40 km a day = 25 days, so 2026-07-10
By time: 12 months later, 2027-03-01

2026-07-10 comes first: "km comes first", status "due soon"
```

### 3. Status

| Status | Rule |
|---|---|
| 🔴 Overdue | km left below zero **or** time limit passed |
| ⚪ No record | never logged, so there is nothing to count from. The honest answer is "check it" |
| 🟡 Due soon | up to 1,000 km or 30 days left |
| 🟢 OK | everything else |

The thresholds live in `DEFAULT_RULES` in `js/rules.js`. "No record" was a decision: showing "OK" for something that was never checked felt like lying.

### 4. Forecast

For each service the app starts at the next due date and walks forward, interval by interval, until it leaves the 12 months. Every stop adds the service cost to that month. Overdue and "no record" items go in the current month, because that's when they should be done. A km-only item with no km per day yet can't be placed on a calendar, so it's left out and the screen says so.

### 5. Translations

Every text comes from `js/i18n.js`, one dictionary per language, with `{placeholders}`:

```js
translate('pt', 'left.days', { n: 12 });       // "em 12 dias"
translate('fr', 'left.daysLate', { n: 5 });    // "5 jours de retard"
```

- Missing key: falls back to English, then to the key itself, so the screen never breaks.
- Tests fail if PT or FR is missing a key, if a service has no name in some language, or if a placeholder was lost in a translation.
- Messages are stored as a key plus parameters, not as text, so switching the language also translates the last success or error message.
- Numbers, dates and money follow the language (62,408 km / 62.408 km / 62 408 km), but prices stay in reais because the car is in Brazil.
- French uses a space before ":" like French typography does.

---

## Technical decisions

- **Rules separated from the screen.** `js/rules.js` has only pure functions (no DOM, no storage), so they run in Node for the tests and would survive a rewrite in React.
- **Dates in local time.** `new Date('2026-03-10')` is midnight UTC, which is still March 9th in Brazil. Dates are built with `new Date(y, m, d)`, and impossible dates like 31 Feb are refused. Tests pass with `TZ=UTC` and `TZ=America/Sao_Paulo`.
- **Sample data relative to today.** With fixed dates the demo would slowly become a screen full of "overdue".
- **Chart drawn by hand in SVG.** Twelve bars don't need a library. The month labels are HTML under the SVG so they keep a readable size on a phone.
- **No `confirm()` popup.** "Start empty" clears everything and offers an undo instead.
- **Visual made with the Manifesto theme of [Hallmark](https://github.com/Nutlope/hallmark)** (a design skill that avoids the generic AI look), then made rounder: dark warm background, Anton for headings, Public Sans for everything else, pill buttons and red only for "overdue" and the main button.
- **The car in the background is my own SVG silhouette**, not a real model or brand. A scroll handler (one update per frame with `requestAnimationFrame`) sets a CSS variable from 0 to 1, and the CSS turns it into opacity and a slide. Animations only touch `transform` and `opacity`, so the browser doesn't have to redo the layout.

---

## Project structure

```
car-service-planner/
├── index.html          # Single page: car summary, ledger, forecast, forms, history
├── css/
│   ├── tokens.css      # Colours, fonts and spacing (Hallmark Manifesto theme)
│   ├── base.css        # Base rules: focus ring, overflow, reduced motion
│   └── style.css       # Layout, ledger, chart, forms, phone layout
├── js/
│   ├── rules.js        # Business rules: km per day, due dates, status, forecast, validation
│   ├── sample-data.js  # Fictional car, service items and history, dates relative to today
│   ├── i18n.js         # EN / PT / FR texts and the translate() helper
│   ├── motion.js       # Scroll watermark, section fade-in, bars growing in
│   └── app.js          # Screen: rendering, events, language switch, localStorage
├── tests/
│   ├── rules.test.js   # Unit tests for the rules (node:test)
│   └── i18n.test.js    # Makes sure no language is missing a text
├── package.json
└── LICENSE
```

---

## Running locally

The app uses ES modules, so it needs to be served (opening `index.html` straight from the file system won't load the scripts).

```bash
git clone https://github.com/CelsoJr011/car-service-planner.git
cd car-service-planner

python3 -m http.server 8000
# or
npx serve .
```

Then open **http://localhost:8000**.

### Running the tests

Node.js 18 or newer, nothing to install:

```bash
npm test
```

---

## What I learned

- "Whichever comes first" sounds like one `if`, but it means turning km into a date first, so both limits can be compared on the same scale.
- Date math in JavaScript has traps: time zones, and months with different lengths.
- Saying *why* a line is late (km or time) is what makes the screen useful. Without it, it's just a red word.
- Storing messages as keys instead of text made the language switch much simpler than I expected.

---

## Next steps

- [ ] More than one car
- [ ] Edit and delete entries in the history
- [ ] Import the intervals from a JSON file per car model
- [ ] Export the history as CSV for the next workshop visit
- [ ] Rewrite the screen in React + TypeScript

---

## 🇧🇷 Resumo em português

Planejador de manutenção para um carro. Cada item (óleo, filtros, velas, fluido de freio, correia dentada, pneus...) vence **por km ou por tempo, o que chegar primeiro**. O app estima o km de hoje a partir das leituras do hodômetro, mostra o que está atrasado, vencendo ou sem registro, explica qual limite decide cada linha e faz uma previsão de gastos para os próximos 12 meses. Tem a opção de uso severo (intervalos menores), funciona em português, inglês e francês (botões EN / PT / FR no topo) e foi feito com HTML, CSS e JavaScript puro, com testes das regras e das traduções. Carro, histórico e preços são fictícios.

---

## License

MIT, see [LICENSE](LICENSE).

## Author

**Celso de Azevedo Rodrigues Junior**
Logistics Operations · Data · IT Support | Building with JavaScript and TypeScript

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/celso-j-a25688153)
[![GitHub](https://img.shields.io/badge/GitHub-CelsoJr011-181717?style=flat&logo=github&logoColor=white)](https://github.com/CelsoJr011)
