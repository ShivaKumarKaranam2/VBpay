# Tasks: Smart UPI Spend Interceptor

**Input**: Design documents from `/specs/001-smart-upi-interceptor/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/openapi.yaml,
quickstart.md

**Organization**: Tasks are grouped by user story to enable independent implementation and
testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it touches a different file with no incomplete-task
  dependency.
- **[Story]**: Maps to the user story in spec.md.
- Every task includes an exact file path.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the backend, mobile app, and test tooling.

- [X] T001 Create backend package structure under backend/app/, backend/tests/, and backend/scripts/ per specs/001-smart-upi-interceptor/plan.md
- [X] T002 Create mobile package structure under mobile/app/, mobile/src/, mobile/android/, and mobile/tests/ per specs/001-smart-upi-interceptor/plan.md
- [X] T003 Initialize Python 3.11 project dependencies in backend/pyproject.toml
- [X] T004 Initialize Expo/React Native dependencies in frontend/package.json
- [X] T005 Configure backend pytest and coverage in backend/pyproject.toml
- [X] T006 Configure mobile Jest and React Native Testing Library in frontend/package.json
- [X] T007 Configure backend formatting and linting in backend/pyproject.toml
- [X] T008 Configure mobile formatting and linting in mobile/.eslintrc.cjs and mobile/.prettierrc
- [X] T009 Create backend environment template in backend/.env.example
- [X] T010 Create mobile environment template in mobile/.env.example
- [X] T011 Create backend application entry point in backend/app/main.py
- [X] T012 Create mobile application entry point in frontend/App.tsx

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared database, schema, theme, navigation, state, and API infrastructure.

**CRITICAL**: No user story work starts before this phase is complete.

- [X] T013 Create database engine and session lifecycle in backend/app/db/session.py
- [X] T014 Create environment-backed settings in backend/app/core/config.py
- [X] T015 [P] Create SQLAlchemy User model in backend/app/models/user.py
- [X] T016 [P] Create SQLAlchemy Transaction model in backend/app/models/transaction.py
- [X] T017 [P] Create SQLAlchemy MerchantCache model in backend/app/models/merchant_cache.py
- [X] T018 [P] Create SQLAlchemy RoundUpLedger model in backend/app/models/roundup_ledger.py
- [X] T019 [P] Create SQLAlchemy SocialSplit model in backend/app/models/social_split.py
- [X] T020 Create SQLAlchemy model registration in backend/app/models/__init__.py
- [X] T021 Create database initialization and migration entry point in backend/app/core/init_db.py
- [X] T022 Create shared Pydantic base types and enums in backend/app/schemas/common.py
- [X] T023 Create shared API error schema in backend/app/schemas/errors.py
- [X] T024 Create API dependency helpers in backend/app/api/dependencies.py
- [X] T025 Create shared theme tokens for tabular numerals, category dots, and Green/Amber/Red states in frontend/src/theme/tokens.ts
- [X] T026 Create reusable BottomSheet component in frontend/src/components/BottomSheet.tsx
- [X] T027 Create theme token unit tests in mobile/tests/theme/tokens.test.ts
- [X] T028 Create BottomSheet interaction tests in mobile/tests/components/BottomSheet.test.tsx
- [X] T029 Create mobile API client in frontend/src/services/api.ts
- [X] T030 Create mobile persistent state store in mobile/src/state/store.ts
- [X] T031 Create mobile pending-confirmation persistence service in frontend/src/services/pendingConfirmation.ts
- [X] T032 Create mobile navigation types in mobile/app/navigation/types.ts
- [X] T033 Create four-tab navigator shell in mobile/app/navigation/TabNavigator.tsx
- [X] T034 Create root navigator and profile route in mobile/app/navigation/AppNavigator.tsx
- [X] T035 Create shared screen layout component in mobile/src/components/ScreenLayout.tsx
- [X] T036 Create shared rupee text component with `fontVariant: ['tabular-nums']` in frontend/src/components/RupeeText.tsx
- [X] T037 Create shared state badge component with icon and label in mobile/src/components/StateBadge.tsx
- [X] T038 Create shared category dot component in mobile/src/components/CategoryDot.tsx
- [X] T039 Create demo seed script in backend/scripts/seed_demo.py
- [X] T040 Create backend database test fixture in backend/tests/conftest.py
- [X] T041 Create mobile test setup in mobile/tests/setup.ts

**Checkpoint**: Shared infrastructure is ready; user-story phases can proceed.

---

## Phase 3: User Story 1 - Onboarding and Trust Setup (Priority: P1)

**Goal**: A first-time user can complete onboarding, optionally take the persona quiz,
review privacy trust, and continue when optional permissions are declined.

**Independent Test**: A new user can complete screens 01-03, choose or skip persona
answers, and reach Home without location or notification permission.

### Tests for User Story 1

- [X] T042 [P] [US1] Add onboarding navigation test in mobile/tests/screens/OnboardingFlow.test.tsx
- [X] T043 [P] [US1] Add optional permission decline test in mobile/tests/screens/PrivacyTrustScreen.test.tsx
- [X] T044 [P] [US1] Add persona skip/default test in mobile/tests/screens/PersonaQuizScreen.test.tsx

### Implementation for User Story 1

- [X] T045 [P] [US1] Create screen 01 Splash in mobile/app/screens/01_SplashScreen.tsx
- [X] T046 [P] [US1] Create screen 02 three-card intro in mobile/app/screens/02_IntroCarouselScreen.tsx
- [X] T047 [P] [US1] Create screen 03 privacy trust and persona quiz container in mobile/app/screens/03_PrivacyPersonaScreen.tsx
- [X] T048 [US1] Create five-card persona quiz component in mobile/src/components/MoneyPersonaQuiz.tsx
- [X] T049 [US1] Add persona outcome mapping for Impulse Sprinter, Social Spender, Comfort Buyer, Balanced Saver, and neutral default in mobile/src/services/persona.ts
- [X] T050 [US1] Add permission pre-framing copy and optionality state in mobile/src/services/permissions.ts
- [X] T051 [US1] Wire screen 01-03 navigation in mobile/app/navigation/AppNavigator.tsx
- [X] T052 [US1] Persist onboarding completion and selected persona in mobile/src/state/store.ts
- [X] T053 [US1] Add manual-entry fallback when optional permissions are declined in mobile/app/screens/03_PrivacyPersonaScreen.tsx
- [X] T054 [US1] Add onboarding accessibility labels and focus order in mobile/app/screens/01_SplashScreen.tsx, mobile/app/screens/02_IntroCarouselScreen.tsx, and mobile/app/screens/03_PrivacyPersonaScreen.tsx

**Checkpoint**: User Story 1 works independently and reaches Home without required
optional permissions.

---

## Phase 4: User Story 2 - Scan, Assess, and Complete a UPI Payment (Priority: P1)

**Goal**: Deliver the complete scan-to-pay loop, including risk evaluation, non-blocking
alert, native UPI handoff, and resume confirmation.

**Independent Test**: A valid UPI QR reaches native handoff and returns to an accurate,
deduplicated paid/cancelled confirmation.

### Tests for User Story 2

- [X] T055 [P] [US2] Add evaluate-spend endpoint unit tests in backend/tests/unit/test_evaluate_spend.py
- [X] T056 [P] [US2] Add Sarvam router service unit tests in backend/tests/unit/test_sarvam_router.py
- [X] T057 [P] [US2] Add transaction endpoint unit tests in backend/tests/unit/test_transactions.py
- [X] T058 [P] [US2] Add QR parser unit tests in frontend/tests/upiUri.test.ts
- [X] T059 [P] [US2] Add Red Alert trigger and timer-free test in frontend/tests/RedAlert.test.tsx
- [X] T060 [P] [US2] Add primary demo-loop integration test in frontend/tests/App.test.tsx

### Backend for User Story 2

- [X] T061 [P] [US2] Create evaluate-spend Pydantic schemas in backend/app/schemas/evaluate_spend.py
- [X] T062 [P] [US2] Create transaction Pydantic schemas in backend/app/schemas/transaction.py
- [X] T063 [US2] Create Sarvam AI router service with Prism model routing and deterministic fallback in backend/app/services/sarvam_router.py
- [X] T064 [US2] Create evaluate-spend endpoint in backend/app/api/evaluate_spend.py
- [X] T065 [US2] Create transaction endpoint with idempotency and state validation in backend/app/api/transactions.py
- [X] T066 [US2] Register evaluate-spend and transaction routes in backend/app/main.py
- [X] T067 [US2] Add deterministic budget-and-mood fallback rules in backend/app/services/risk_fallback.py
- [X] T068 [US2] Add idempotency lookup and terminal-state enforcement in backend/app/services/transaction_service.py

### Mobile for User Story 2

- [X] T069 [P] [US2] Create screen 04 Home in mobile/app/screens/04_HomeScreen.tsx
- [X] T070 [P] [US2] Implement screen 05 QR Scanner flow in frontend/App.tsx
- [X] T071 [P] [US2] Implement screen 06 Amount & Purse flow in frontend/App.tsx
- [X] T072 [P] [US2] Implement screen 07 Instant Risk Check flow in frontend/App.tsx
- [X] T073 [P] [US2] Implement screen 08 Red Alert Overlay flow in frontend/App.tsx
- [X] T074 [P] [US2] Implement screen 09 UPI Handoff Sheet flow in frontend/App.tsx
- [X] T075 [P] [US2] Implement screen 10 Pending Confirmation flow in frontend/App.tsx
- [X] T076 [US2] Create standard UPI URI parser and validator in frontend/src/services/upiUri.ts
- [X] T077 [US2] Create native UPI app discovery and handoff service in frontend/src/services/upiHandoff.ts
- [X] T078 [US2] Create greedy Indian rupee note-purse component for ₹500, ₹200, ₹100, ₹50, ₹20, and ₹10 in frontend/src/components/RupeeNotePurse.tsx
- [X] T079 [US2] Add rupee note-purse greedy-denomination tests in frontend/tests/RupeeNotePurse.test.tsx
- [X] T080 [US2] Create live time-cost and 10-year mirror component in mobile/src/components/TimeCostMirror.tsx
- [X] T081 [US2] Create one-tap mood selector component in mobile/src/components/MoodSelector.tsx
- [X] T082 [US2] Create merchant memory and repeat-visit service in mobile/src/services/merchantMemory.ts
- [X] T083 [US2] Add 24-hour regret-check pin component in mobile/src/components/RegretCheckPin.tsx
- [X] T084 [US2] Wire Home, Scanner, Amount, Risk, Alert, Handoff, and Confirmation routes in mobile/app/navigation/AppNavigator.tsx
- [X] T085 [US2] Add pending confirmation resume and deduplication flow in frontend/src/services/pendingConfirmation.ts
- [X] T086 [US2] Add Home remaining-budget ring, saved-by-pausing counter, and thumb-zone QR action in mobile/app/screens/04_HomeScreen.tsx
- [X] T087 [US2] Add QR scanner remaining-budget pill and voice-mic placement in mobile/app/screens/05_QRScannerScreen.tsx
- [X] T088 [US2] Add full-screen timer-free alert with primary Cancel & Save and secondary Proceed in frontend/src/components/RedAlert.tsx
- [X] T089 [US2] Add strict-mode optional Emergency/Justification tag in mobile/app/screens/08_RedAlertScreen.tsx
- [X] T090 [US2] Add supported UPI app bottom sheet in frontend/src/components/BottomSheet.tsx
- [X] T091 [US2] Add paid/cancelled confirmation bottom sheet in frontend/App.tsx

**Checkpoint**: User Story 2 works independently from valid QR through deduplicated
confirmation.

---

## Phase 5: User Story 3 - Review Statements and Spend Patterns (Priority: P2)

**Goal**: Provide period statements, geo-spatial insights, and PDF export.

**Independent Test**: A location-enabled transaction appears in a selected period, map,
and exported PDF.

### Tests for User Story 3

- [X] T092 [P] [US3] Add statements endpoint unit tests in backend/tests/unit/test_statements.py
- [X] T093 [P] [US3] Add statement-period aggregation tests in backend/tests/unit/test_statement_service.py
- [X] T094 [P] [US3] Add statements and spend-map screen tests in mobile/tests/screens/StatementsSpendMap.test.tsx

### Implementation for User Story 3

- [X] T095 [P] [US3] Create statement Pydantic schemas in backend/app/schemas/statement.py
- [X] T096 [US3] Create statement aggregation service in backend/app/services/statement_service.py
- [X] T097 [US3] Create statement endpoint in backend/app/api/statements.py
- [X] T098 [US3] Register statement route in backend/app/main.py
- [X] T099 [P] [US3] Create screen 11 Statements & Spend Map in mobile/app/screens/11_StatementsSpendMapScreen.tsx
- [X] T100 [US3] Add location capture and geo-tagging service in mobile/src/services/location.ts
- [X] T101 [US3] Add Daily/Weekly/Monthly/Yearly statement selector in mobile/app/screens/11_StatementsSpendMapScreen.tsx
- [X] T102 [US3] Add daily trail, danger zones, cluster heatmap, commute/leisure split, burn-rate forecast, and day-of-week radar in mobile/app/screens/11_StatementsSpendMapScreen.tsx
- [X] T103 [US3] Add bank-style PDF rendering with expo-print in mobile/src/services/statementPdf.ts
- [X] T104 [US3] Add shared category palette to statement, map, and PDF rendering in mobile/src/theme/categoryPalette.ts
- [X] T105 [US3] Add statement and map API adapter in mobile/src/services/statements.ts
- [X] T106 [US3] Add statement PDF export test in mobile/tests/services/statementPdf.test.ts

**Checkpoint**: User Story 3 works independently for period selection, map visualization,
and PDF export.

---

## Phase 6: User Story 4 - Build Savings and Track Goals (Priority: P2)

**Goal**: Convert skipped spending into visible streak, projection, goal, round-up, and
social split progress.

**Independent Test**: A user can mark a no-spend day, calculate a 10-year skipped-spend
projection, update a goal, and create a round-up or social split.

### Tests for User Story 4

- [X] T107 [P] [US4] Add savings projection unit tests in mobile/tests/services/savingsProjection.test.ts
- [X] T108 [P] [US4] Add round-up and social split service tests in mobile/tests/services/savingsLedger.test.ts
- [X] T109 [P] [US4] Add Intelligence & Savings screen tests in mobile/tests/screens/IntelligenceSavings.test.tsx

### Implementation for User Story 4

- [X] T110 [P] [US4] Create screen 12 Intelligence & Savings in mobile/app/screens/12_IntelligenceSavingsScreen.tsx
- [X] T111 [US4] Create no-spend streak calendar component in mobile/src/components/NoSpendStreakCalendar.tsx
- [X] T112 [US4] Create skipped-spend SIP projection service in mobile/src/services/savingsProjection.ts
- [X] T113 [US4] Create goal visualizer component in mobile/src/components/GoalVisualizer.tsx
- [X] T114 [US4] Create round-up shadow ledger service in mobile/src/services/roundupLedger.ts
- [X] T115 [US4] Create social split tracker service in mobile/src/services/socialSplits.ts
- [X] T116 [US4] Add no-spend, projection, goal, round-up, and social split UI sections to mobile/app/screens/12_IntelligenceSavingsScreen.tsx
- [X] T117 [US4] Add explicit demo-data labels to round-up and social split views in mobile/app/screens/12_IntelligenceSavingsScreen.tsx
- [X] T118 [US4] Persist savings and social split state in mobile/src/state/store.ts

**Checkpoint**: User Story 4 works independently with visible assumptions and demo labels.

---

## Phase 7: User Story 5 - Persona-Adaptive Coaching and Configure Privacy (Priority: P3)

**Goal**: Complete AI coaching, persona submission, voice parsing, settings, and optional
local-only notification fallback.

**Independent Test**: A user can submit persona answers, ask the coach, parse supported
voice input, change settings, and receive only approved local payment notifications.

### Tests for User Story 5

- [X] T119 [P] [US5] Add voice-parse endpoint unit tests in backend/tests/unit/test_voice_parse.py
- [X] T120 [P] [US5] Add coach-chat endpoint unit tests in backend/tests/unit/test_coach_chat.py
- [X] T121 [P] [US5] Add persona-submit endpoint unit tests in backend/tests/unit/test_persona_submit.py
- [X] T122 [P] [US5] Add notification parser unit tests for approved debit/credit messages in mobile/android/app/src/test/java/com/vbpay/native/NotificationParserTest.kt
- [X] T123 [P] [US5] Add notification parser rejection tests for OTPs and non-payment apps in mobile/android/app/src/test/java/com/vbpay/native/NotificationParserTest.kt
- [X] T124 [P] [US5] Add coach and persona screen tests in mobile/tests/screens/CoachPersona.test.tsx
- [X] T125 [P] [US5] Add profile/settings persistence tests in mobile/tests/screens/ProfileSettings.test.tsx

### Backend for User Story 5

- [X] T126 [P] [US5] Create voice-parse Pydantic schema in backend/app/schemas/voice.py
- [X] T127 [P] [US5] Create coach-chat Pydantic schema in backend/app/schemas/coach.py
- [X] T128 [P] [US5] Create persona-submit Pydantic schema in backend/app/schemas/persona.py
- [X] T129 [US5] Create Sarvam STT voice parsing service in backend/app/services/voice_parser.py
- [X] T130 [US5] Create `sarvam-105b` tool-calling coach service in backend/app/services/coach_service.py
- [X] T131 [US5] Create persona scoring service in backend/app/services/persona_service.py
- [X] T132 [US5] Create voice-parse endpoint in backend/app/api/voice_parse.py
- [X] T133 [US5] Create coach-chat endpoint in backend/app/api/coach_chat.py
- [X] T134 [US5] Create persona-submit endpoint in backend/app/api/persona_submit.py
- [X] T135 [US5] Register voice, coach, and persona routes in backend/app/main.py

### Mobile for User Story 5

- [X] T136 [P] [US5] Create screen 13 AI Coach & Persona in mobile/app/screens/13_AICoachScreen.tsx
- [X] T137 [P] [US5] Create screen 14 Profile & Settings in mobile/app/screens/14_ProfileSettingsScreen.tsx
- [X] T138 [US5] Create voice quick-log service for English, Hinglish, and Telugu in mobile/src/services/voiceQuickLog.ts
- [X] T139 [US5] Create persona-adaptive coach UI in mobile/app/screens/13_AICoachScreen.tsx
- [X] T140 [US5] Create profile settings service for budget, income, Strict Mode, goal, and listener toggle in mobile/src/services/profileSettings.ts
- [X] T141 [US5] Add logout state revocation in mobile/src/services/logout.ts
- [X] T142 [US5] Add Android 11+ `<queries>` declarations for PhonePe, GPay, Paytm, and BHIM in mobile/android/app/src/main/AndroidManifest.xml
- [X] T143 [US5] Create local-only notification regex parser in mobile/android/app/src/main/java/com/vbpay/native/NotificationParser.kt
- [X] T144 [US5] Create optional NotificationListenerService in mobile/android/app/src/main/java/com/vbpay/native/NotificationListenerService.kt
- [X] T145 [US5] Create React Native notification bridge that exposes only parsed fields in mobile/src/native/NotificationListenerBridge.ts
- [X] T146 [US5] Add package allowlist and debit/credit keyword checks to mobile/android/app/src/main/java/com/vbpay/native/NotificationParser.kt
- [X] T147 [US5] Add raw-string discard and no-network guarantee to mobile/android/app/src/main/java/com/vbpay/native/NotificationListenerService.kt
- [X] T148 [US5] Add notification listener permission toggle to mobile/app/screens/14_ProfileSettingsScreen.tsx
- [X] T149 [US5] Wire screens 13-14 and persona/coach/settings routes in mobile/app/navigation/AppNavigator.tsx

**Checkpoint**: User Story 5 works independently with approved model routing, persona
adaptation, and local-only notification rejection.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final consistency, privacy, reliability, and validation checks.

- [X] T150 [P] Add backend API contract test for all endpoints in backend/tests/contract/test_openapi_contract.py
- [X] T151 [P] Add mobile navigation smoke test for all 14 screens in mobile/tests/navigation/AllScreens.test.tsx
- [X] T152 [P] Add shared theme compliance test for tabular numerals and state labels in mobile/tests/theme/fintechCraft.test.ts
- [X] T153 [P] Add privacy boundary test proving raw notification text is never sent in mobile/tests/native/NotificationPrivacy.test.ts
- [X] T154 Add demo-data labeling audit in backend/scripts/seed_demo.py and mobile/src/components/DemoDataBadge.tsx
- [X] T155 Add API error handling and request logging in backend/app/api/errors.py
- [X] T156 Add mobile error boundary and retry state in mobile/src/components/AppErrorBoundary.tsx
- [X] T157 Add accessibility audit for screen 01-14 in mobile/tests/navigation/Accessibility.test.tsx
- [X] T158 Add quickstart end-to-end validation script in specs/001-smart-upi-interceptor/quickstart.md
- [X] T159 Run backend test suite from backend/ with pytest
- [X] T160 Run mobile test suite from mobile/ with npm test
- [X] T161 Run quickstart validation from specs/001-smart-upi-interceptor/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 Setup**: No dependencies.
- **Phase 2 Foundational**: Depends on Phase 1 and blocks all user-story work.
- **Phases 3-7**: Depend on Phase 2. User stories can run in parallel after foundation,
  but the recommended order is US1 -> US2 -> US3 -> US4 -> US5.
- **Phase 8 Polish**: Depends on all selected stories.

### User Story Dependencies

- **US1**: No dependency on another story; requires the shared theme and navigation.
- **US2**: No dependency on US1 for API or payment-loop testing, but uses the shared
  navigation and theme.
- **US3**: Uses transaction data created by US2 but remains independently testable with
  seeded transactions.
- **US4**: Uses transaction and round-up entities but remains independently testable with
  seeded data.
- **US5**: Uses account settings and persona state; can be tested with a seeded user.

### Within Each User Story

- Tests are written before implementation and must fail before implementation.
- Backend models and schemas precede services and endpoints.
- Services precede endpoints.
- Shared components precede story screens.
- Screen integration follows component and service implementation.
- Story checkpoint validation occurs before moving to the next priority.

---

## Parallel Execution Examples

### User Story 1

```text
T042 Onboarding navigation test
T043 Permission decline test
T044 Persona skip test
T045 Splash screen
T046 Intro screen
T047 Privacy/persona screen
```

### User Story 2

```text
T055 Evaluate-spend unit tests
T056 Sarvam router unit tests
T057 Transaction unit tests
T058 UPI URI parser tests
T061 Evaluate-spend schemas
T062 Transaction schemas
T069 Home screen
T070 QR scanner screen
T071 Amount & Purse screen
T072 Instant Risk screen
T073 Red Alert screen
T074 UPI Handoff screen
T075 Pending Confirmation screen
```

### User Story 3

```text
T092 Statements endpoint tests
T093 Aggregation tests
T094 Statements screen tests
T095 Statement schemas
T099 Statements & Spend Map screen
```

### User Story 4

```text
T107 Projection tests
T108 Ledger tests
T109 Savings screen tests
T110 Intelligence & Savings screen
```

### User Story 5

```text
T119 Voice endpoint tests
T120 Coach endpoint tests
T121 Persona endpoint tests
T122 Approved notification parser tests
T123 OTP/non-payment parser tests
T126 Voice schema
T127 Coach schema
T128 Persona schema
T136 AI Coach screen
T137 Profile & Settings screen
```

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2)

1. Complete Phase 1 Setup.
2. Complete Phase 2 Foundational.
3. Complete US1 onboarding and trust setup.
4. Complete US2 scan-to-pay loop.
5. Stop and validate the primary payment journey independently.

### Incremental Delivery

1. Add US3 statements and spend map.
2. Add US4 savings and goals.
3. Add US5 coaching, persona, voice, and notification fallback.
4. Run Phase 8 polish and quickstart validation.

### Parallel Team Strategy

- Backend team: foundational models, schemas, services, and endpoint tests.
- Mobile team: theme, navigation, shared components, and screens.
- Android/privacy team: manifest queries, parser module, listener service, and parser tests.

---

## Notes

- Tasks marked [P] are parallelizable only when their files have no incomplete dependency.
- Story labels are required for every user-story phase task.
- Exact file paths are included for every task.
- Tests are included because endpoint unit tests and notification parser unit tests were
  explicitly requested.
- Stop at each checkpoint and verify the story independently before continuing.

---

## Phase 9: Convergence

- [X] T162 **CRITICAL** Route English, Hinglish, and Telugu voice quick-log through Sarvam STT and preserve explicit parse failure handling per Constitution IV and FR-036 (contradicts)
- [X] T163 **CRITICAL** Apply `fontVariant: ['tabular-nums']` to every rupee figure and place QR Scan, Voice Mic, Pay, and Cancel controls in the bottom 35% per Constitution V (contradicts)
- [X] T164 **CRITICAL** Separate demo seed values from live account values and label every mock or seeded financial display per Constitution VI and FR-038 (contradicts)
- [X] T165 Implement a dynamic Green→Amber→Red daily-limit ring with icon and crisp state label per FR-006 and US2/AC3 (partial)
- [X] T166 Infer merchant category and repeat-visit context from merchant identity/location and allow user correction per FR-012 (partial)
- [X] T167 Add opportunity-cost explanation and flying-rupee save feedback to the timer-free Red Alert while preserving both actions per FR-017 (partial)
- [X] T168 Remove the hardcoded UPI app fallback and show only discovered installed supported apps with a clear empty state per FR-019 and US2/AC5 (partial)
- [X] T169 Implement real Daily/Weekly/Monthly/Yearly statement entries, category breakdown, geo-tagged records, map trail/geofences/heatmap, and PDF entries per FR-022–FR-024 and US3 (partial)
- [X] T170 Implement persisted no-spend calendar, assumptions-visible SIP projection, target/saved/remaining goal progress, round-up ledger, and social split records per FR-025–FR-029 and US4 (partial)
- [X] T171 Execute approved wallet tools in `sarvam-105b` coach responses and ground answers in available wallet data/persona per FR-030–FR-031 and US5/AC1 (partial)
- [X] T172 Persist daily budget, hourly income, Strict Mode, primary goal, and listener setting across restart per FR-032 and FR-039 (partial)
- [X] T173 Clear pending confirmation and private local stores on logout so the current user's private wallet data is revoked per FR-040 and US5/AC4 (partial)
- [X] T174 Persist the 24-hour regret check and emergency/justification tag with the pending transaction decision per FR-013 and FR-018 (partial)
- [X] T175 Add Kotlin unit tests for approved debit/credit messages plus OTP, unrelated package, and unrelated keyword rejection per FR-033–FR-035 and US5/AC2 (partial)
- [X] T176 Extract and wire distinct numbered screen components 06–10 so all 14 specified screens are connected and independently addressable per FR-001 (partial)
- [X] T177 Persist account-scoped persona, settings, transactions, merchant memory, round-up ledger, and social splits per FR-037 (partial)
- [X] T178 Add deep SIP/wealth-plan routing to the Sarvam `sarvam-105b` model when a deep-plan request is selected per Constitution IV (partial)
