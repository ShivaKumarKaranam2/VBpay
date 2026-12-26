# Implementation Plan: Smart UPI Spend Interceptor

**Branch**: `001-smart-upi-interceptor` | **Date**: 2026-12-26
**Spec**: [spec.md](spec.md)

## Summary

Build ViramBachatPey as a mobile-first Android experience with a modular FastAPI backend.
The implementation is split into four independently demonstrable vertical slices:

1. backend spend evaluation and transaction persistence;
2. the primary scan-to-pay loop and non-blocking risk overlay;
3. statements, geo-spatial insights, and savings intelligence;
4. voice, AI coaching, persona, and passive notification fallback.

The plan preserves native UPI handoff, strict on-device privacy, deterministic fallback,
and demo/live data separation.

## Technical Context

**Language/Version**: TypeScript/React Native on Expo Dev Client or Bare CLI; Python 3.11+

**Primary Dependencies**: React Native navigation; `react-native-vision-camera` or
`expo-camera`; `react-native-upi-launcher`; `expo-location`; `react-native-maps`;
`react-native-gifted-charts`; `expo-print`; FastAPI; SQLAlchemy; OpenAI-compatible SDK
pointed at the Sarvam AI base URL

**Storage**: SQLite for development/demo; PostgreSQL-compatible SQLAlchemy models and
configuration for production

**Testing**: Jest/React Native Testing Library for mobile behavior; pytest for API,
service, privacy parsing, and database behavior

**Target Platform**: Android 11+ mobile application and Python API service

**Project Type**: Mobile application plus API backend

**Performance Goals**: Valid QR parsing and risk UI feedback within 2 seconds; no
countdown or delayed payment action; local notification parsing completes immediately

**Constraints**: Native UPI app handoff only; no paid gateway or direct NPCI API claim;
strict allowlist-only notification listener; raw notification text never leaves device;
all rupee figures use tabular numerals; primary controls remain in the bottom 35%

**Scale/Scope**: One Android user account per demo session; 14 connected screens; four
core tabs; six persisted data domains

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Non-blocking emergency UX**: PASS. The plan includes a timer-free Red Alert Overlay
  and both Cancel & Save and Proceed to Pay actions.
- **Zero-API UPI interception**: PASS. The plan uses native UPI intent handoff and Android
  11+ package queries only.
- **Strict on-device privacy**: PASS. Notification parsing is isolated, allowlist-only,
  local, and raw-text discard-first.
- **AI routing**: PASS. Prism is reserved for risk; `sarvam-105b` for coaching; Sarvam STT
  for voice; deep plans remain a later routing extension.
- **Fintech UI craft**: PASS. The plan explicitly covers tabular numerals, non-color state
  indicators, thumb-zone controls, and a shared category palette.
- **Simplicity/reliability**: PASS. The plan uses modular FastAPI/SQLAlchemy, SQLite demo
  storage, PostgreSQL-ready models, and explicit demo seeds.

## Project Structure

### Documentation (this feature)

```text
specs/001-smart-upi-interceptor/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── openapi.yaml
└── spec.md
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── api/
│   ├── core/
│   ├── models/
│   ├── schemas/
│   └── services/
├── scripts/
│   └── seed_demo.py
└── tests/

mobile/
├── app/
│   ├── navigation/
│   ├── screens/
│   └── components/
├── src/
│   ├── services/
│   ├── native/
│   └── state/
├── android/
│   └── app/src/main/
│       ├── AndroidManifest.xml
│       └── java/.../NotificationListenerService.kt
└── tests/
```

**Structure Decision**: Use a mobile-plus-API structure. Backend and mobile modules remain
separate so native Android privacy code can be isolated and API contracts can be tested
independently.

## Phase 0: Research

The plan resolves the following decisions in [research.md](research.md):

- camera choice and QR parsing behavior;
- UPI app discovery and native handoff;
- notification listener package/keyword allowlisting;
- Sarvam OpenAI-compatible request/response handling and deterministic fallback;
- PostgreSQL-compatible SQLAlchemy schema and SQLite demo setup;
- mobile persistence for pending confirmation;
- statement PDF generation and geo visualization.

## Phase 1: Design

The design artifacts establish:

- [data-model.md](data-model.md): entities, relationships, validation, and states;
- [contracts/openapi.yaml](contracts/openapi.yaml): public API request/response contracts;
- [quickstart.md](quickstart.md): runnable validation scenarios.

## Vertical Slice Plan

### Phase 1 - Backend Core

**Goal**: Deliver a tested spend-evaluation and transaction API foundation.

- Create SQLAlchemy models for users, transactions, merchant cache, round-up ledger, and
  social splits.
- Add SQLite demo configuration and PostgreSQL-compatible engine settings.
- Add explicit demo seed scripts; mark seeded rows as demo data.
- Implement `POST /api/evaluate-spend`:
  - validate amount, budget, merchant, mood, and location context;
  - call Sarvam Prism through the OpenAI-compatible SDK;
  - normalize impulse probability;
  - fall back to deterministic budget-and-mood rules on service failure;
  - return alert trigger, probability, and explainable reason.
- Implement `POST /api/transactions` with idempotency protection and confirmed/cancelled
  state handling.
- Add contract, fallback, idempotency, and database tests.

**Exit criteria**: API contract tests pass; deterministic fallback is exercised; duplicate
transaction submissions produce one record; demo seeds are visibly labeled.

### Phase 2 - Primary Payment Loop

**Goal**: Deliver the 4-tab shell and screens 04-10 as a complete user journey.

- Build navigation with Home/Scan & Pay, Statements & Spend Map, Intelligence & Savings,
  and AI Coach & Persona tabs; expose Profile & Settings from app chrome.
- Implement Home (04), QR Scanner (05), Amount & Purse (06), Red Alert Overlay (08), UPI
  Handoff Sheet (09), and Resume Confirmation (10).
- Use the selected camera package to parse standard UPI QR strings.
- Build the Indian rupee note purse, time-cost view, 10-year mirror, mood row, merchant
  memory, repeat-visit count, and regret-check pin.
- Add a timer-free full-screen alert with primary Cancel & Save and secondary Proceed.
- List installed supported UPI apps and launch a prefilled native UPI URI.
- Persist pending confirmation across app interruption and resume.
- Add mobile tests for navigation, QR parsing, alert trigger, handoff, and confirmation.

**Exit criteria**: A valid QR can reach native UPI handoff and return to an accurate
pending confirmation without duplicate logging.

### Phase 3 - Geo Statements and Savings

**Goal**: Deliver Statements & Spend Map (11) and Intelligence & Savings (12).

- Add location capture and geo-tagged transaction enrichment when permission is granted.
- Implement Daily, Weekly, Monthly, and Yearly statement aggregation.
- Generate bank-style PDF statements with `expo-print`.
- Build spend map trail, danger-zone geofences, cluster heatmap, commute/leisure split,
  burn-rate forecast, and day-of-week radar.
- Implement no-spend streaks, skipped-spend SIP projection, goal visualizer, round-up
  shadow ledger, and social split tracker.
- Use one category color-dot palette across statements, map, and PDF.

**Exit criteria**: A location-enabled transaction appears in the selected statement and
map; a selected-period PDF exports; savings calculations and demo labels are accurate.

### Phase 4 - Voice, Coach, Persona, and Passive Fallback

**Goal**: Complete the remaining intelligence and privacy surfaces.

- Add Sarvam STT voice quick-logging for English, Hinglish, and Telugu.
- Implement `sarvam-105b` tool-calling coach chat with available wallet tools.
- Add the five-card money persona quiz and persona-adaptive nudges.
- Add optional Android `NotificationListenerService` fallback.
- Add Android 11+ `<queries>` entries for PhonePe, GPay, Paytm, and BHIM.
- Isolate notification parsing in a regex module that allowlists package names and debit/
  credit keywords, emits only the four parsed fields, and discards raw text.
- Add privacy tests proving OTP, personal SMS, chat, unrelated package, and unrelated
  message rejection.

**Exit criteria**: Voice parses supported languages; coach calls only approved wallet tools;
persona persists; notification fallback rejects every non-approved input.

## Constitution Re-check

After Phase 1 design, verify:

- all API contracts preserve native UPI handoff and no gateway claim;
- notification contracts expose only parsed fields;
- all UI requirements include non-color status and tabular numerals;
- demo seed behavior is explicitly isolated and labeled;
- no unresolved clarification remains.

## Complexity Tracking

No constitution violations require justification.
