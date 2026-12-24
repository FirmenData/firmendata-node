# Changelog

## Unreleased

Regenerated from the updated API contract. No change to the method signatures.

**Persons: ages instead of birth dates**

- `date_of_birth` and `birth_month` stay in the types and are always empty.
  Persons carry `birth_year` and `age` (current calendar year minus birth
  year); French officers carry `birth_year` only.
- Persons under 18 are not named. Where owners are listed, their row stays
  without a name and with the new `hidden_reason` set to `"minor"`; everywhere
  else they are left out.

## 1.12.0 (2026-12-23)

Regenerated from the updated API contract. Additive.

**Finland**

- Finnish companies (`FI`, register type `FI-YTJ`) are now available through
  the API: search, autocomplete, company profiles and the feeds accept and
  return them. `Country`, `country_code` and `RegisterType` carry `FI` and
  `FI-YTJ`, and `rechtsform` adds 27 Finnish legal forms (for example
  `'Osakeyhtiö'`, `'Julkinen osakeyhtiö'`, `'Osuuskunta'`).
- Company profiles include `fi_register`, present for Finnish companies only:
  Business ID (Y-tunnus) and the date it was granted, Trade Register status
  with the registration and end dates, liquidations, bankruptcies and
  reorganisations with their dates (`FiSituation`), register entries such as
  the VAT register (`FiRegisterMembership`), current parallel and auxiliary
  names (`FiOtherName`), taxable income and taxes assessed per tax year
  (`FiTaxYear`) and the date of the register data. It names no natural
  persons.
- Financial figures are available for Finnish companies that filed their
  annual accounts in digital form. There are no copies of the filed documents.
- `region` accepts the 19 Finnish regions (`'FI-18'` Uusimaa, `'FI-11'`
  Pirkanmaa, `'FI-19'` Varsinais-Suomi, …).
- `InsolvencyCategory` adds the Finnish bankruptcy and restructuring notices
  (`'Konkurssi alkanut'`, `'Konkurssi päättynyt'`,
  `'Yrityssaneeraus alkanut'`, `'Yrityssaneeraus päättynyt'`), and legal
  status events list the Finnish register (`prh`) among their `sources`.
- Finnish company IDs are `FI.` followed by the eight digits of the Business
  ID without its hyphen. Finnish companies support `details` and `history`
  subscriptions; `history` carries the legal-status timeline. `shareholders`
  and `ubo` answer `not_applicable` for Finland.

The contract has no other changes.

## 1.11.0 (2026-12-22)

Regenerated from the updated API contract. Additive for code that reads
responses; code that builds a `CompanyDetail` itself needs the new
`pl_public_body_register` field, which is `null` for other companies.

**Lithuania**

- Lithuanian companies (`LT`, register type `LT-JAR`) are now available through
  the API: search, autocomplete, company profiles and the feeds accept and
  return them. `Country`, `country_code` and `RegisterType` carry `LT` and
  `LT-JAR`, and `rechtsform` adds the Lithuanian legal forms (for example
  `'Uždaroji akcinė bendrovė'`, `'Akcinė bendrovė'`, `'Mažoji bendrija'`).
- Company profiles include `lt_register`, present for Lithuanian companies
  only: legal-entity code, registration and removal dates, legal status
  (Lithuanian and English) and its date, share capital, which management
  bodies are registered and since when, the number of participants by
  category, whether the participant and beneficial-owner lists were filed,
  NGO and support-recipient status, unfiled or late annual accounts, taxes
  paid per year (`LtTaxYear`) and the date of the register data. It names no
  natural persons.
- `region` accepts the ten Lithuanian counties (`'LT-VL'` Vilnius,
  `'LT-KU'` Kaunas, `'LT-KL'` Klaipėda, …).
- `InsolvencyCategory` adds the Lithuanian insolvency statuses
  (`'Bankrutuojantis'`, `'Bankrutavęs'`, `'Likviduojamas dėl bankroto'`,
  `'Restruktūrizuojamas'`), and legal status events list the Lithuanian
  register (`lrjar`) among their `sources`.
- Lithuanian company IDs are `LT.` followed by the nine-digit legal-entity
  code. Lithuanian companies support `details` and `history` subscriptions;
  `history` carries the legal-status timeline. `shareholders` and `ubo` answer
  `not_applicable` for Lithuania.

**Also in the contract**

- French company profiles list officers in `management`, with the birth year
  only. `Member` adds `appointed_on` and `prospecting_opt_out` for them: when
  `prospecting_opt_out` is `true`, never use that officer for direct
  marketing. `auditors` also covers France, and legal status events add
  `rne` to `sources`.
- Company profiles include `pl_public_body_register` (REGON, website and the
  date last seen in the Catalogue of Public Entities) for Polish public
  bodies, and `rechtsform` adds their eight legal forms (for example
  `'Uczelnia publiczna'`, `'Jednostka samorządowa'`).
- Autocomplete accepts a `limit` above 25 and returns up to 25 suggestions.
  The API description documents its own limit of 20 requests per second,
  counted apart from the other calls; its calls still count toward the minute
  limit.

## 1.10.0 (2026-12-16)

Regenerated from the updated API contract.

**France**

- French companies are now available through search, autocomplete, company
  profiles and the feeds. `Country` and `country_code` add `FR`, and
  `RegisterType` adds `FR-SIREN`. `rechtsform` adds French legal forms such as
  `'SAS, société par actions simplifiée'` and `'Société en nom collectif'`.
- Company profiles add `fr_register` (`FrRegisterBlock`) with SIREN, seat
  SIRET, creation and registration dates, share capital, the commercial court
  registry, dissolution, dormancy and liquidation dates, corporate purpose,
  declared domains, NAF activity codes, employee band, enterprise category,
  ESS and société à mission flags, `prospecting_opt_out`,
  `partial_diffusion` and `data_as_of`.
- `region` accepts French region codes such as `'FR-IDF'` for Île-de-France
  and `'FR-974'` for La Réunion.
- `InsolvencyCategory` adds French BODACC notice kinds such as
  `'Ouverture de liquidation judiciaire'`. Legal-status events add `sirene`
  and `bodacc` to `sources`.

**Also in the contract**

- French company IDs use `FR.` followed by the nine-digit SIREN. The contract
  documents attribution to Insee’s Sirene directory, INPI’s national register
  of companies and DILA’s BODACC gazette.
- For French companies, history returns the legal-status timeline. France
  supports `details` and `history` subscriptions. Shareholder and
  beneficial-owner endpoints document `not_applicable` for French companies.

## 1.9.0 (2026-12-16)

Regenerated from the updated API contract. Additive for code that reads
responses; see **Changed** for code that builds response objects itself.

**Estonia**

- Estonian companies (`EE`, register type `EE-AR`) are now available through
  the API: search, autocomplete, company profiles and the feeds accept and
  return them. `Country`, `country_code` and `RegisterType` carry `EE` and
  `EE-AR`, and `rechtsform` adds the Estonian legal forms (for example
  `'Osaühing'`, `'Aktsiaselts'`, `'Mittetulundusühing'`).
- Company profiles include `ee_register`: registry code, legal form (Estonian
  and English), status and its date, registration and deletion dates, VAT
  registration, share capital, financial-year end and the newest
  annual-report year.
- `region` accepts the Estonian counties (`'EE-37'` Harju, `'EE-79'` Tartu, …).
- `InsolvencyCategory` adds the Estonian bankruptcy notice kinds, and legal
  status events list the Estonian register (`arireg`) among their `sources`.

**Also in the contract**

- Search: `ust_id_nr` is accepted as another spelling of the `ust_idnr`
  filter, matching the field name in company responses.
- `FinancialMetric.revenue_basis` (`turnover`, `premiums` or
  `insurance_revenue`) says what `revenue` measures; `claims` carries an
  insurer's claims incurred.
- Feed responses also carry the `pagination` object of the other list
  endpoints.
- Error bodies (`Problem`) document `allowed` (422 for unknown query
  parameters), `balance` and `cost` (402) and `existing_subscription_id`
  (409 on subscription create).
- Webhook payload schemas (`WebhookBody` and related) are part of the
  generated types.

**Changed**

- Response types now mark every field the API always sends as required: a
  field without a value is sent as `null`, never left out, and the types say
  so (`city: string | null` instead of `city?: string | null`). Reading
  responses is unaffected; code that builds response objects by hand, such as
  test fixtures typed as `FeedEvent` or `CompanyDocumentList`, has to set
  those fields (to `null` where there is no value).

## 1.8.0 (2026-12-11)

Additive, non-breaking.

- `downloadFinancialDocument(euId, fileId)`: presigned download URL for a
  filed annual-accounts file (German and Austrian companies), using the
  `attachment.file_id` of a `financial_publications` entry whose attachment
  has `downloadable` set. Billed once per file.
- `getCreditBalance()`: the account's free monthly and purchased credits.
  Free. New types `FinancialDocumentDownload` and `CreditBalance`.
- Both new methods take an optional per-call `timeoutMs`.

**Fixed**

- Live calls (`fetchRealtime: true`, document listings and downloads) are no
  longer retried after a server error that did not come from the API itself,
  such as a proxy's 502, Cloudflare's 520–524 or an HTML error page. Such a
  call may have completed and been billed; the `ServerError` now says so. A
  server error from the API itself (`application/problem+json`) is still
  retried, because the API never bills a call that failed on the server.
- The API key no longer appears when the client is logged or serialised
  (`console.log`, `util.inspect`, `JSON.stringify`). It is kept in a private
  field; `client.apiKey` still reads it.
- CommonJS TypeScript projects (`module: node16`/`nodenext`) now get the
  CommonJS type declarations (`index.d.cts`) instead of failing to compile
  the import.
- A `503` with `Retry-After` is now waited out like a 429 (up to 20 seconds);
  a longer wait is thrown at once.
- `maxRetries: NaN` (or `Infinity`) no longer retries without end: it falls
  back to the default of 2. Negative values count as 0, fractions are
  truncated.
- Ids that are empty, `.` or `..` now throw `TypeError` before anything is
  sent. Encoded or not, they would have reached a different endpoint.

**Changed**

- `retryAfter` is now available on every `APIError`: set from the server's
  `Retry-After` on a 429 or a 503, otherwise `undefined`.
- A random 0–250 ms is added to the server's `Retry-After`, still within the
  20-second cap, so clients that were told the same wait do not all return
  at the same moment. The default stays at 2 retries.
- `String(error)` for an `APIError` includes the request id, as in the Python
  SDK.
- README: 800 free credits every month; examples for the quick start and
  annual-accounts files compile with `strictNullChecks`; top-level `await`
  needs an ES module; the subscription methods `listSubscriptions`,
  `getSubscription`, `deleteSubscription`, `listEvents` and `getEvent`; keep
  at most 5 requests in flight per account.
- The publish workflow only publishes from a version tag; a manual run from
  a branch is skipped.

## 1.7.0 (2026-12-10)

Regenerated from the updated API contract. Additive; one response field is
now nullable (see **Search**).

**Poland, Belgium, Latvia, Denmark and Norway**

- Polish (`PL`, register type `PL-KRS`), Belgian (`BE`, `BE-KBO`), Latvian
  (`LV`, `LV-UR`), Danish (`DK`, `DK-CVR`) and Norwegian (`NO`, `NO-ENH`)
  companies are now available through the API: search, autocomplete, company
  profiles and the feeds accept and return them. `Country`, `country_code`
  and `RegisterType` carry `BE`, `LV`, `DK`, `NO` and their register types,
  and `rechtsform` adds the Belgian, Latvian, Danish and Norwegian legal forms
  (for example `'BV / SRL (BE)'`, `'Sabiedrība ar ierobežotu atbildību'`,
  `'Anpartsselskab'`, `'Aksjeselskap'`).
- Company profiles include a register block per country: `be_register`,
  `lv_register`, `dk_register` and `no_register` (identification number,
  legal form, status and dates, activity, and the country's own register
  facts such as Belgian establishments, Latvian former names, Danish
  production units or Norwegian register memberships).
- `contact.direct_marketing_notice` is set when the register forbids using
  the company's contact data for direct marketing (Danish companies marked
  reklamebeskyttet); show it with the contact data.
- `InsolvencyCategory` adds the insolvency notice kinds of more countries,
  and legal status events list the new registers among their `sources`.

**Search**

- New filters `region` (region keys in any country: ISO 3166-2 such as
  `DE-BY` or `NO-03`, ONS region codes for the UK) and `legal_form_category`
  (`limited_company`, `stock_company`, `general_partnership`, … across
  countries), both typed on `SearchFilters`.
- `SearchHit.legal_status` is now `null` for a company appended by
  `fetchRealtime` whose status is not known yet. Code that reads it as always
  set should handle `null`.

**Financials**

- `financial_publications[].attachment` carries `downloadable` (whether the
  API's annual-accounts file download serves the file; DE and AT) and
  `content_type`. The client has no method for that download yet.

**Other**

- `vat_verification_source` adds `tax_register`: the country's own VAT
  register lists the company as an active VAT payer under the number.
- `lei_graph.ultimate_parent`: the ultimate parent in the LEI graph, when reported
  and not the direct parent.
- `getList`: `sort_direction` defaults to `asc` for `sort: 'name'`, `desc`
  otherwise, as in search.
- `revenue_max` on the insolvency feed is documented as inclusive, like
  `revenue_min`.

## 1.6.0 (2026-12-04)

Regenerated from the updated API contract. Additive, non-breaking.

**Ireland, Spain and Czechia**

- Irish (`IE`, register type `IE-CRO`), Spanish (`ES`, `ES-RM`) and Czech
  (`CZ`, `CZ-VR`) companies are now available through the API: search,
  autocomplete, company profiles and the feeds accept and return them.
  `Country`, `country_code` and `RegisterType` carry `CZ` and `CZ-VR`, and
  `rechtsform` adds the Czech legal forms (for example
  `'Společnost s ručením omezeným'`, `'Akciová společnost'`).
- Company profiles include `cz_register` for Czech companies: identification
  number (IČO), register part, file number and court, registration and
  deletion dates, objects of business, activity codes and the employee size
  class.
- For Irish companies, `industry_categorization.wz_2025_codes` entries carry
  `register_industry`: the register's own NACE Rev. 2 class (`code`, `title`,
  `source` — `declared` or `derived`).
- `es_register.status_kind` adds `moved` (seat moved to another province);
  `register_status_date` is then the first publication for the new register
  sheet.
- Legal status events list the Irish, Spanish and Czech registers and
  gazettes among their `sources`.

**Legal status**

- `legal_status` adds `inactive`: the register shows the company as closed or
  dormant without a deletion, and the company can be reopened. It appears on
  company profiles, search hits and feed companies, and as a `legal_status`
  search filter value. Code that switches exhaustively over `legal_status`
  should handle the new value.

**Shareholders**

- Shareholder rows carry `source`: `gesellschafterliste` (the default) or
  `register` for the partners of a KG read from the commercial register, with
  their `role` (limited or general partner).

## 1.5.0

Regenerated from the updated API contract. Additive, non-breaking.

**Financials**

- `getFinancials()` accepts `fetchRealtime: true` to check for new annual
  accounts before answering: German filings via the register, UK accounts
  from Companies House. It is a live call (at least `REALTIME_TIMEOUT_MS`,
  never retried once it may have reached the server) and costs more
  credits; other countries ignore the flag. The option is sent only when `true`, and `timeoutMs` overrides
  the call's timeout.
- Live fetches use one register check per company per day: a company already
  checked today (UTC) is answered from that check, at the realtime price,
  without asking the register again.
- If a live German fetch exceeds its time limit, the response carries stored
  data with `platform_unavailable` while the fetch completes in the
  background; a retry shortly after usually returns `success`.
- Financials include `coverage`, set when a register publishes no accounts
  figures (Irish and Spanish companies); such a response is not charged.

**UK (GB) companies**

- UK companies from Companies House: `company_number` on company profiles,
  search hits, autocomplete hits and feed companies; UK legal forms and
  insolvency categories; officers' `birth_year`, `birth_month` and readable
  `display_name`; UBO `share_band` and `control_types`.
- Company profiles include `uk_filing_status`, `disqualified_officers`,
  `payment_practices`, `charity` (registered charities in England and Wales)
  and `attribution`, the data attribution to display with the company.
- UK charity legal forms (charitable trust, unincorporated association,
  educational endowment, statutory corporation, other charity form).
- Search accepts `jurisdiction` (ISO 3166-1 alpha-2 codes or country names)
  to find UK companies incorporated outside the UK, such as overseas
  entities.

**Ireland and Spain**

- Types for the upcoming Irish (`IE`, `IE-CRO`) and Spanish (`ES`, `ES-RM`)
  coverage, with their legal forms; these countries are not yet available
  through the API.
- Company profiles include `ie_filing_status`, `es_register` and
  `data_coverage`, which lists the data areas a register does not publish.

**Coverage and fields**

- Company profiles include `vat_check` (the latest EU VIES check of the VAT
  number), `vat_verified`, `vat_verified_at` and `vat_verification_source`,
  `authorised_signatories` (Prokura and other authorised signatories),
  `auditors` (Swiss statutory auditors), `procurement_notices` (EU public
  procurement notices naming the company as buyer or winner) and
  `founded_at`.
- History board changes carry a departure `reason` (`dissolution` when the
  member held office until the company was dissolved).
- Search accepts `company_name_match` (`words`, the default, or `prefix`)
  together with `company_name`.
- Persons include `title_after` (post-nominal degrees); previous
  registrations include the former `name` and `original_founded_at`.
- The contract includes `GET /v1/account/credits` (free); the client has no
  method for it yet, and its response type is available through `paths`.

## 1.4.0

Regenerated from the updated API contract. Additive, non-breaking.

**Client behaviour**

- Company calls accept German ids without their register-number suffix or
  branch-court part when they identify exactly one company. Response `eu_id`
  values remain canonical. When several companies match,
  `AmbiguousCompanyIdError` (a `ConflictError`) exposes `candidates` with
  each company's canonical `eu_id`, `name` and `is_deleted` flag.

**Financials**

- `getFinancials()` accepts `scope` (`entity`, `group`, or both by default)
  and `year` for a single fiscal year. Combining `year` with `years` raises
  `ValidationError` from the server.

**Coverage and fields**

- Entity and group statements are kept apart in `history.by_scope`;
  financial metrics, rows and summaries identify their `statement_scope`.
- Company profiles include an EU SME declaration (`eu_sme_declaration`).
- Company profiles include previous registration details (`previous_registration`).
- Financials include a group accounts reference (`group_accounts`) when a
  parent's consolidated accounts carry the company's current figures.
- Document coverage includes an external document link (`external_url`).
- WZ 2025 classification sources and other classification representations
  are included in classification results.
- Shareholder coverage includes a `reason` explaining its status.

## 1.3.0

Regenerated from the updated API contract. Additive, except where noted for
`getFinancials()`.

**Coverage and fields**

- Austria: `country: 'AT'`, the Austrian register type (`AT-FB`), Firmenbuch
  courts in `register_court`, the Austrian states in `bundesland`, and
  Austrian legal forms.
- `autocomplete()` accepts an optional `country` (`DE`, `CH` or `AT`);
  autocomplete hits include `registered_seat`.
- Company contact details include `phones` (phone and fax numbers) and
  `primary_email`.
- Financial summaries include `latest_equity`; each year in `history.metrics`
  carries its top-level `balance_sheet` and `income_statement` positions.
- Error messages fall back to the problem's new `message` field, which
  `Problem` now declares.

**New methods**

- Beta event feeds: `feedNewCompanies()` and `feedInsolvencies()`, with
  schema-derived query, response and event types. Both accept
  `register_court` (German Registergericht or Austrian Firmenbuch court names,
  repeated values combined with OR); on the insolvency feed it filters by the
  company's register court, not the insolvency court.
- `iterateFeedNewCompanies()` and `iterateFeedInsolvencies()` return a
  `FeedIterator`: use it with `for await`, events are deduplicated on `id`
  within the run, and `nextCursor` holds the cursor of the last fully consumed
  page (including empty pages) to persist and resume from.
- `getLists()` and `getList(listId, { limit, cursor, sort, sort_direction })`
  read your company lists. Both are free.
- `searchAll(filters, { maxResults })` yields every search hit, following
  `next_cursor` with only the cursor and `limit` after the first page, and
  stops at `has_more: false`, `maxResults` or 10,000 results. Each page of up
  to 50 results costs 1 credit.
- `testDelivery()` and `resendEvent()` are typed from the contract
  (`SubscriptionTestRequest` / `SubscriptionTestResponse`,
  `SubscriptionEventResendResponse`) instead of `unknown`.

**Financials**

- `getFinancials()` takes `details`. The API now returns the full line items
  by default; pass `details: false` for the lean response. `includeLineItems`
  is deprecated and sent as `details` (it no longer sends `include=line_items`).
  Calls that passed nothing now receive the full line items, as the API does.

**Client behaviour**

- Every request sends `X-FirmenData-Client: node-sdk/<version>`. On Node the
  `User-Agent` is `firmendata-node/<version> node/<node version>`; it is never
  set in a browser-like runtime. The new `appInfo: { name, version?, url? }`
  option appends your integration to it. `VERSION` is exported.
- New `onResponse` option: called for every HTTP response with `status`,
  `headers`, `requestId` and `creditsCharged`.
- Realtime calls (`fetchRealtime: true`), document listings and downloads are
  no longer retried after a timeout, a gateway timeout or a connection that
  broke after the request was sent — the server bills them when it finishes,
  so a retry could be billed twice. Their timeout is at least 150 seconds
  (`REALTIME_TIMEOUT_MS`) unless the call passes its own `timeoutMs`, which the
  live-capable methods now accept.
- A `429` whose `Retry-After` exceeds 20 seconds throws `RateLimitError` at
  once, with `retryAfter` in seconds, instead of waiting 20 seconds per retry
  and failing anyway.
- The README documents the SDK as server-side only: browser calls from
  third-party sites are blocked by CORS.

## 1.2.1

Regenerated from the updated API contract. Additive, non-breaking:

- The `company_size` search filter now accepts `kleinst`
  (Kleinstkapitalgesellschaft, § 267a HGB), alongside `klein` and `mittelgross`.
  Its description now refers to § 267 / § 267a HGB.

## 1.2.0

Regenerated from API contract 1.2.0. Additive, non-breaking:

- Company profiles, search/list rows and autocomplete hits now require
  `country_code` (`DE` or `CH`). Search hits also include `registered_seat`.
- Search accepts a single `country` and multiple Swiss `canton` codes,
  OR-merged with `bundesland`; `rechtsform` includes Swiss legal forms such
  as `AG (CH)` and `GmbH (CH)`. `sort=name` defaults to ascending.
- `listDocuments(euId)` returns `CompanyDocumentList` from a live registry
  check, including older DK versions, document IDs, labels, dates, latest
  and stored flags, file IDs, fetch timestamps and outdated flags, plus
  `coverage`, `freshness` and `country_code`. Costs 5 credits; Swiss, empty
  and registry-unreachable responses are unbilled.
- `downloadDocument()` accepts `documentId` for a specific DK version with
  a matching `fileType`. It cannot be combined with `fileId` or
  `fetchRealtime: true`. Responses include `document_id` and `label`.

## 1.0.0

Regenerated from API contract 1.1.0. **Breaking:**

- `CompanyDetail.status` is now `legal_status`.
- `CompanyFinancials.id` is now `eu_id`.
- `SubscriptionList` and `SubscriptionEventList` return `data` (was `items`)
  plus the standard `pagination` object; `listEvents()` takes a `cursor`.
- `getFinancials()` is lean by default: pass `{ includeLineItems: true }` for
  the P&L / balance-sheet rows; `years` limits the history. Subsidiaries are
  capped at 25 (`subsidiaries_total` has the count).
- `CompanyHistory` uses English keys and ISO dates (see the API reference).
- `APIError.errors` is `{ param, message }[]` (was free-form).
- Cursors are signed: pass `next_cursor` back unchanged.
- The API now rejects unknown parameters, unknown values and inverted ranges
  with `ValidationError`.
- `execution_time_ms` is an integer; `Wz2025Score.score` is 0–1.

New fields include `is_branch`, `register_canton`, `uid` (Swiss companies),
`is_outdated` on documents, and the latest revenue, profit and headcount with
their years in `financial_summary`. Responses carry `X-Credits-Charged`;
answers without data (e.g. no cap table on file) cost no credits.
