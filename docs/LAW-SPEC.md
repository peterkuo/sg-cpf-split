# LAW-SPEC: Singapore CPF 2026 Contribution Rates & OW Ceiling (`sg-cpf-split`)

## 1. Metadata & Effective Window
- **App Slug**: `sg-cpf-split`
- **Jurisdiction**: Singapore (SG — Central Provident Fund Board / CPF)
- **Statute / Scheme**: Central Provident Fund Act 1953 — 2026 CPF Contribution Rates (Age <=55: 37%, >55–60: 34%, >60–65: 25%, >65–70: 16.5%, >70: 12.5%) & S$8,000 Monthly Ordinary Wage (OW) Ceiling (effective 2026-01-01)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: SGD (S$); total CPF rounded to nearest dollar, employee share floored (`floor`), employer share = `total - employee`.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Central Provident Fund Board (CPF) | CPF Contribution Rates from 1 January 2026 (Singapore Citizens & 3rd+ Year PRs) | https://www.cpf.gov.sg/employer/employer-obligations/how-much-cpf-contributions-to-pay |
| S2 | Central Provident Fund Board (CPF) | CPF Ordinary Wage (OW) Ceiling Increase to S$8,000 Effective 1 January 2026 | https://www.cpf.gov.sg/member/faq/growing-your-savings/cpf-contributions/what-is-the-cpf-salary-ceiling |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyOrdinaryWageSgd` | number | `> 750` | `6000` | Monthly Ordinary Wage in SGD (capped at `S$8,000` from `2026-01-01`; up from `S$7,400` in 2025). |
| `age` | integer | `16..90` | `35` | Employee age determining CPF contribution bracket. |

### 3.2 Core Statutory Constants (Effective `2026-01-01`, SC / 3rd+ Yr PR, Wages > S$750, S1, S2)
1. **Monthly OW Ceiling (2026, S2)**: **`S$8,000`** (Annual Salary Ceiling remains `S$102,000`).
2. **2026 Contribution Rates (Employer / Employee / Total, S1)**:
   - `Age <= 55`: `17%` / `20%` / **`37%`**
   - `55 < Age <= 60`: `16%` / `18%` / **`34%`** (increased +1.5% in Jan 2026)
   - `60 < Age <= 65`: `12.5%` / `12.5%` / **`25%`** (increased +1.5% in Jan 2026)
   - `65 < Age <= 70`: `9%` / `7.5%` / **`16.5%`**
   - `Age > 70`: `7.5%` / `5%` / **`12.5%`**

### 3.3 Exact Calculation Algorithm
```text
cappedOw = min(monthlyOrdinaryWageSgd, 8000)
totalCpf = round0(cappedOw * totalRate(age))
employeeCpf = floor(cappedOw * empRate(age))
employerCpf = totalCpf - employeeCpf
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Age 35, OW S$6,000 -> Emp 20% = S$1,200, Er 17% = S$1,020, Total = S$2,220)**: `age=35, monthlyOrdinaryWageSgd=6000, cappedOw=6000, employeeCpf=1200, employerCpf=1020, totalCpf=2220` (S1).
2. **Case 2 (Age 35, OW S$9,000 capped at 2026 S$8,000 ceiling -> Emp S$1,600, Er S$1,360, Total S$2,960)**: `age=35, monthlyOrdinaryWageSgd=9000, cappedOw=8000, employeeCpf=1600, employerCpf=1360, totalCpf=2960` (S2).
3. **Case 3 (Age 58, OW S$5,000 -> 2026 18%/16%/34% -> Emp S$900, Er S$800, Total S$1,700)**: `age=58, monthlyOrdinaryWageSgd=5000, cappedOw=5000, employeeCpf=900, employerCpf=800, totalCpf=1700` (S1).
4. **Case 4 (Age 62, OW S$5,000 -> 2026 12.5%/12.5%/25% -> Emp S$625, Er S$625, Total S$1,250)**: `age=62, monthlyOrdinaryWageSgd=5000, cappedOw=5000, employeeCpf=625, employerCpf=625, totalCpf=1250` (S1).
5. **Case 5 (Age 68, OW S$4,000 -> 7.5%/9%/16.5% -> Emp S$300, Er S$360, Total S$660)**: `age=68, monthlyOrdinaryWageSgd=4000, cappedOw=4000, employeeCpf=300, employerCpf=360, totalCpf=660` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Singapore CPF 2026 contribution rates (incl. senior +1.5% hikes) and S$8,000 OW ceiling effective 2026-01-01 across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B11 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched 2026 S$8,000 OW ceiling, senior rate hikes (34%/25%), round/floor/remainder rounding, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
