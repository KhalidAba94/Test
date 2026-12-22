# Roll-out plan: all sectors

The archive is final. The coverage index of 26 Nov 2026 (`data/archive_coverage_index.xlsx`) lists 273 Main Market companies in 22 sectors, all on Drive. Collected is not the same as validated: the index's own checks are sample-based.

The Energy (6) and Banks (10) pilots are signed off. The remaining 257 companies are built in waves. Each wave follows `METHODOLOGY.md` and the 27 template changes, including the full trace of every figure. Each wave is added to the same workbook, HTML and deck, so the all-sector presentation grows wave by wave.

## Waves

| Wave | Sectors | Companies | Template | Known issues from the index |
|---|---|---|---|---|
| 1 | Telecommunication Services, Utilities | 4 + 6 | corporate | One telecom has a 31 Mar year-end; one utility has scanned PDFs |
| 2 | Materials | 49 | corporate | 17 with scanned PDFs; one Sep and one Mar year-end; Luberef (from Energy) |
| 3 | Capital Goods, Transportation, Commercial & Professional Services | 18 + 9 + 7 | corporate | OGC moved from Nomu (Jul 2025); two Capital Goods period checks unresolved |
| 4 | Consumer Discretionary Distribution & Retail, Consumer Durables & Apparel, Consumer Services, Media and Entertainment | 12 + 5 + 19 + 4 | corporate | Aldrees (from Energy, Sep 2025); July and March year-ends |
| 5 | Consumer Staples Distribution & Retail, Food & Beverages, Household & Personal Products | 8 + 22 + 1 | corporate | SADAFCO year-end change (short 9-month 2023); NOFOTH moved from Nomu (Jan 2026) |
| 6 | Health Care Equipment & Services, Pharma, Biotech & Life Sciences, Software & Services | 12 + 3 + 7 | corporate | CMCER and AZM moved from Nomu; AZM has a 30 Jun year-end |
| 7 | Real Estate Management & Development, REITs | 16 + 19 | corporate; REIT | REIT PDFs may be fund reports, not full statements; several scanned annuals |
| 8 | Financial Services, Insurance | 10 + 26 | financial services; insurance (IFRS 17) | Insurance XBRL is about four years stale, so 2023–2026 must come from the PDFs |

## Templates

- **corporate**: the Energy template. Revenue, gross profit, EBITDA (calculated, IFRS 16 basis), operating income, net profit, operating cash flow, capex, free cash flow and net debt, plus sector-specific operating measures where filed.
- **bank**: the Banks template.
- **REIT**: rental income, funds from operations, net asset value per unit, distributions and leverage.
- **insurance**: IFRS 17 insurance revenue, insurance service result, net investment result, combined ratio where it can be derived, and solvency where disclosed.
- **financial services**: by business model (exchange, asset managers and brokers, finance companies); the bank-style or corporate-style lines are used per company and labelled.

## Non-December year-ends and transfers from Nomu

Fiscal years are kept as filed. Each fiscal year is labelled by the calendar year that holds most of its months (GO Telecom: April 2025 to March 2026 = FY2025), and the full years are in the sector totals on that basis. A year-to-date period that is not nine months (GO Telecom's six months to 30 September) is shown on the company page only and left out of the sector's 9M totals, growth and ratios (`short_periods` in the set's `sectors.json`). The difference is always disclosed, as in the Telecom workbook (validated 3 Dec 2026), in five places: the company page's period note and data notes, the sector sheet's intro line, the Overview note, the Periods section of How_to_read, and the sector commentary's data notes. A year to 30 June is split evenly between two calendar years, so it is labelled by the year in which it starts (Azm: July 2025 to June 2026 = FY2025): its latest audited year is then in the annual columns, and its three months to 30 September follow it as the year-to-date period, as for March year-ends. Companies that moved from Nomu are included in every period (constant universe); their pre-transfer Nomu filings are used and labelled as such.

## Rules confirmed at the Telecom validation (3 Dec 2026)

1. **Read the reporting period from inside every XBRL file, never from its file name.** The exchange mislabels some files: Zain KSA's XBRL files are labelled one year ahead of their content (`2026_Q2_filed2025-08-31.xls` holds the quarter to 30 June 2025). `parse_xbrl_xls.py` reads the period start and end from the filing-information block, facts are filed under that period, and `source_register.py` flags any file whose name disagrees (PERIOD YEAR MISMATCH / PERIOD END MISMATCH on the Sources sheet). A period with no XBRL file is read from the PDF, and the figure's source note says that no XBRL file holds that date.
2. **Keep disclosing fiscal-year differences** as for GO Telecom (see the section above): label, sector treatment and the five places where it is stated.
3. **Cite every source that holds a figure.** Where a figure is read from a statement line and confirmed in a note (for example cash from the note's breakdown, borrowings from the borrowings note), the source gives both pages; where an XBRL file for the same date exists, it is cited as well.

## Decisions taken in the Utilities workbook (Dec 2026)

1. **Opening balance sheet restated, year not restated.** When a later filing restates only the opening balance sheet of its comparative year (Marafiq's FY2024 annual restated 1 Jan 2023), the earlier year (FY2022) is kept as originally reported, so its net debt ÷ EBITDA and return on equity use one basis. The break is disclosed with the restated opening figures.
2. **IFRIC 12 construction spend is capex.** Additions to concession receivables under the financial-asset model are added to capex where they sit in investing cash flows, so free cash flow is after construction spend whatever the accounting model. Where the build-up sits in operating cash flow, it is left there and disclosed.
3. **Equity-like government instruments are kept as printed** (e.g. Saudi Electricity's Mudaraba in equity, with profit before its return). The company page gives the amounts and the alternative view (net debt including the instrument; profit after its return).
4. **One-off rule applied the same way at every company.** Items inside operating income in the named categories (disposal results, remeasurement gains on acquisitions, fair-value results on investments, FX on financing balances, insurance or compensation receipts, settlements) are one-offs whatever their size; other items only when the filing presents them as non-recurring and they exceed 5% of attributable profit. Where a fee is only partly described as one-time (Miahona's development fee), only that part is registered.

## Decisions taken in the Transportation and Commercial workbooks (Dec 2026)

1. **Finance income from the note split.** Where deposit or Murabaha income sits inside "other income" on the face, the amount in the note (or, in an interim, the non-cash adjustment in the cash flow statement) is recorded as finance income, so operating income excludes deposit income at every company. FVTPL gains stay in finance income only where the company's own finance-income line includes them; otherwise they remain in operating income and count as one-offs under item 4 of the Utilities list.
2. **Visa and recruitment costs at manpower companies.** All four manpower companies pay for visas and recruitment through working capital and expense the amortisation in cost of revenue. The amortisation is not added to depreciation and the purchases are not capex, so EBITDA is after these costs. The amounts are disclosed per company. If a company capitalised them through investing cash flows, both the purchases (capex) and the amortisation (depreciation) would be included instead.
3. **Fleet purchases in operating cash flow.** Car-rental and leasing companies buy their fleet through operating cash flow. Capex stays as printed (property and intangibles in investing), so free cash flow already deducts fleet spend through operating cash flow. Fleet purchases are disclosed each year. Used-car sales stay in revenue as normal operations.
4. **One-off rule, clarifications.** Disposal results on property, plant and equipment and intangibles are one-offs whatever their size (as GASCO's in Utilities), except sales of the operating fleet at rental, leasing and bus companies. Lease terminations, lease modifications and sub-lease derecognition count as disposal results. Prior-year zakat or tax reversals booked inside operating income are one-offs. Routine insurance recoveries on accident vehicles at car-rental companies, and recurring government support (fuel reimbursement, workforce subsidies, grants credited every year), are normal operations and not one-offs. Airline sale-and-leaseback gains are one-offs every year; the narrative says they recur.
5. **Concession and maintenance obligations stay outside net debt.** SISCO's port concession obligation and flynas's aircraft maintenance and return provisions are not borrowings or lease liabilities. They are disclosed at each year end; for SISCO, net debt including the obligation is given as an alternative view because its interest sits in finance costs.
6. **Year-end balance sheet restated only in the next interim.** When the 9M2026 interim restates only the 31 December 2025 balance sheet (Maharah, Sadr), FY2025 is kept as in the FY2025 annual, consistent with Utilities item 1. The restated figures are disclosed.

## Decisions taken in the Real Estate workbook (Dec 2026)

1. **Land and construction for sale stay in operating cash flow.** Development property is bought and built through operating cash flow and stays there, with the amounts disclosed by period. Spending a company classifies in investing cash flow on investment property, land or long-term projects is deducted in free cash flow with capital expenditure.
2. **Sales of land and property in revenue are normal trading** at every company, whatever their size and even where the property came out of investment property. They are not one-offs. Gains on property sold outside revenue are one-offs. The earlier 47-company file treated ARDCO's land margin as a one-off; this workbook does not, and says so on the company page.
3. **Investment property at fair value.** Valuation gains and losses are outside calculated EBITDA. Where a company prints gross profit after valuation gains (Almajdiah), gross profit here is revenue less cost of revenue.
4. **Cash is the closing cash of the company's own cash flow statement, without off-plan escrow accounts at every date.** Every developer that sells off-plan (Retal, KEC, Almajdiah, Sumou, Al Ramz, Ladun) now leaves escrow out of cash; where an older cash flow statement or balance sheet still had it inside (Retal, KEC, Sumou, Al Ramz, Ladun), the escrow printed in the notes is taken out. Where a company keeps restricted customer advances in cash (Al Akaria), its definition is kept. Escrow balances and net debt on the other basis are disclosed. Operating cash flow stays as printed, with the effect of escrow movements disclosed for years on the older basis.
5. **Finance income is interest-type income**, including Murabaha deposits, sukuk held to collect, interest on loans to associates and realised gains on swaps that hedge the loans. Unwinding of the discount on instalment sales of plots stays in operating income at every developer.
6. **Shareholder and government loans are borrowings**, with or without interest, when the notes call them loans. This includes the National Housing Company's interest-free project loan at Ladun, which the company shows with payables; borrowings without it are disclosed. Instalments due on land, land contracts with the National Housing Company and balances due to related parties without loan terms are outside borrowings and are disclosed.
7. **Capitalised finance costs are not adjusted.** The amounts capitalised, charged and released through cost of revenue are disclosed, with the effect on interest cover.
8. **Litigation provisions, reversals of provisions and write-backs of liabilities on their own line, gains on modifying or extinguishing debt, forfeited deposits, and buildings received at the end of a land lease are one-offs** whatever their size. White land fees and expected credit losses are operating costs.
9. **Balance sheet corrected only in a later interim.** As in Utilities item 1 and Transportation item 6, the audited year-end is kept (Emaar Economic City FY2025: an error of SAR 70.0m corrected in the 2026 interims; Red Sea FY2025: SAR 29.4m moved from payables to shareholder financing) and the corrected figures are disclosed.

