# TJM2Net

Free, bilingual simulator that answers a single question as simply as possible: **if I earn this much gross as an employee, or this much per day as a freelancer, how much do I actually take home each month?**

Copyright (c) 2026 Riadh MNASRI. All rights reserved.

**Live demo**: [tjm2net.vercel.app](https://tjm2net.vercel.app)

## Features

- **Employee mode**: annual gross salary → monthly net income, with manager (cadre) / non-manager status.
- **Freelance mode**: daily rate (TJM) excl. tax → monthly net income, across 4 legal statuses: micro-entreprise, umbrella company (portage salarial), SASU, EURL.
- **The full breakdown is always visible**: every step (contributions, fees, tax) is listed with its amount, nothing hidden in a black box.
- **Optional income tax**: enter your average tax rate and the simulator also shows net income after tax.
- **Bilingual**: full interface in French and English.

## How the calculation works

No magic formula: everything below is exactly what the simulator computes, with the same rates in the same order. The examples use the simulator's default values (40,000 € gross, 500 € daily rate, 210 billed days) so you can verify them yourself.

### Employee (CDI): from gross to net

In France, the gross salary written in your contract is never what you receive: the employer withholds **employee social contributions** (pension, unemployment insurance, health insurance...) before paying you the rest.

```
Annual net income before tax = Annual gross salary × (1 − employee contribution rate)
Monthly net income            = Annual net income before tax ÷ 12
```

The contribution rate depends on your status:

| Status         | Rate applied | Net / Gross |
| -------------- | ------------ | ----------- |
| Non-manager    | 23%          | 77%         |
| Manager (cadre)| 25%          | 75%         |

**Example** (40,000 € gross, non-manager status):

```
40,000 € − 23% contributions (9,200 €) = 30,800 € annual net income before tax
30,800 € ÷ 12                          = 2,567 € monthly net income before tax
```

If you enter an average tax rate, it is then applied to this net-before-tax amount to get the net-after-tax figure.

### Freelance: from daily rate to net income

The calculation always happens in two steps: first the **annual revenue**, then its conversion into net income depending on the chosen legal status.

```
Annual revenue, excl. tax = Daily rate × billable days in the year
```

The default number of billable days (210) is not 218 (the theoretical number of working days in France): it also removes days spent on business development, training, and gaps between contracts, to stay realistic. Adjust it freely.

#### Micro-entreprise

The simplest regime: social contributions are a fixed percentage of revenue, with no deductible expenses.

```
Social contributions          = Annual revenue × 21.1%
Annual net income before tax  = Annual revenue − Social contributions
```

**Example** (500 € daily rate, 210 days):

```
Annual revenue (500 € × 210 days)        = 105,000 €
− Social contributions (21.1% of revenue) = − 22,155 €
= Annual net income before tax            = 82,845 €
÷ 12                                      = 6,904 € monthly net income
```

For income tax, the taxable base benefits from a 34% flat allowance (BNC regime, services) before applying the average tax rate.

⚠️ Micro-entreprise is capped at **77,700 € of revenue per year** (services, 2025). Beyond that, you automatically switch to the standard tax regime and this estimate no longer applies. The simulator warns you if you exceed this threshold.

#### Umbrella company and SASU: the same engine as regular employment

In an umbrella company (portage salarial) as well as in a SASU where you pay yourself a salary, you are **treated as an employee** ("assimilé salarié"): the same employer and employee contributions as a manager (cadre) in a regular job apply. What changes is only how the starting "gross" figure is obtained:

```
Available revenue = Annual revenue − upstream fees
Annual gross       = Available revenue ÷ (1 + 42%)   ← employer contributions
Net before tax     = Annual gross × (1 − 25%)         ← employee contributions (same as a CDI manager)
```

The 42% employer contributions and 25% employee contributions are the same rates as a regular manager-status employee: this is intentional, since both portage salarial and a salaried SASU are legally a form of employment.

**What differs between the two statuses is the "upstream fees" line:**

- **Umbrella company**: the umbrella company deducts a **management fee**, typically 5% to 10% of invoiced revenue (7% by default here).
- **SASU**: the company covers **annual fixed costs** (accountant, professional insurance...), in euros, before any salary is computed (2,500 € by default here).

**Umbrella company example** (500 € daily rate, 210 days, 7% management fee):

```
Annual revenue                                = 105,000 €
− Management fee (7%)                         = − 7,350 €
= Available revenue                           = 97,650 €
÷ (1 + 42% employer contributions)            = 68,768 € annual gross
− Employee contributions (25%)                = − 17,192 €
= Annual net income before tax                = 51,576 €
÷ 12                                          = 4,298 € monthly net income
```

**SASU example** (500 € daily rate, 210 days, 2,500 €/year fixed costs):

```
Annual revenue                                = 105,000 €
− Annual fixed costs                          = − 2,500 €
= Available revenue                           = 102,500 €
÷ (1 + 42% employer contributions)            = 72,183 € annual gross
− Employee contributions (25%)                = − 18,046 €
= Annual net income before tax                = 54,137 €
÷ 12                                          = 4,511 € monthly net income
```

#### EURL: the self-employed (TNS) regime

In an EURL with a single-member manager, you are not an employee but **self-employed (travailleur non salarié, TNS)**. There is no longer a split between employer and employee contributions: a single social contribution, calculated directly on the net income itself (hence the single division step, instead of two):

```
Available revenue = Annual revenue − annual fixed costs
Net before tax     = Available revenue ÷ (1 + 40%)   ← TNS social contributions
```

**Example** (500 € daily rate, 210 days, 2,500 €/year fixed costs):

```
Annual revenue                                = 105,000 €
− Annual fixed costs                          = − 2,500 €
= Available revenue                           = 102,500 €
÷ (1 + 40% TNS social contributions)          = 73,214 € annual net income before tax
  (of which 29,286 € paid in contributions)
÷ 12                                          = 6,101 € monthly net income
```

For income tax, the taxable base benefits from a 10% flat allowance (business expenses) before applying the average tax rate.

### Why micro-entreprise and EURL leave more net income than umbrella or SASU

This is not a bug: it reflects the real market. Micro-entreprise and EURL don't pay employer contributions (0% and a lower combined TNS rate, respectively), while umbrella companies and a salaried SASU pay the full cost of a regular employee. In exchange, the latter offer better social protection (unemployment benefits under conditions in SASU, manager-level pension in portage), which this simulator does not quantify.

### What this simulator does not model

- The actual progressive income tax brackets (only a single average rate is applied).
- The household's family quotient and other income sources.
- ACRE (partial exemption from contributions in the first year) and other business-creation support schemes.
- The option to pay yourself dividends in a SASU or EURL taxed at corporate tax, which are taxed differently from a salary.
- The specifics of a particular collective bargaining agreement for employees.

For an actual decision (negotiating a daily rate, choosing a legal status), consult an accountant: this simulator gives a quick ballpark figure, not a payslip.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- TypeScript
- Tailwind CSS v4
- [next-intl](https://next-intl.dev) for the bilingual French/English interface
- No data sent to a server: every calculation runs in the browser

## Local development

```bash
npm install
npm run dev
```

The app is served at [http://localhost:3300](http://localhost:3300).

No environment variables are required.

## Available scripts

| Command         | Description                                    |
| --------------- | ----------------------------------------------- |
| `npm run dev`   | Development server (Turbopack, port 3300)       |
| `npm run build` | Production build                                |
| `npm start`     | Runs the production build                       |
| `npm run lint`  | Lints the code with ESLint                      |

## Tests

No automated test suite: the calculation logic is short, pure (no side effects), and centralized in `src/lib/calculs.ts`, which makes it easy to review and verify by hand. The build (`npm run build`) acts as a type-safety guard (strict TypeScript) before every deployment.

## Architecture

```
src/
  app/
    [locale]/
      layout.tsx      header, footer, i18n provider
      page.tsx         single page: the simulator
  components/
    Simulateur.tsx     main component (form + result + calculation breakdown)
    Header.tsx, Footer.tsx, LocaleSwitcher.tsx
  lib/
    calculs.ts         all calculation logic (CDI, micro, umbrella/SASU, EURL), pure and testable
  i18n/                 next-intl configuration (routing, navigation, request)
  proxy.ts              locale routing (fr/en)
messages/
  fr.json, en.json      all interface text, including the pedagogical calculation breakdown
```

## Deployment

Deployed on Vercel, linked to the GitHub repo `riadh-mnasri/tjm2net` (automatic deployment on every push to `main`).

```bash
vercel --prod
```

## License

Personal project, not intended for redistribution. All rights reserved, Riadh MNASRI.
