# Feature Specification: Smart UPI Spend Interceptor

**Feature Branch**: `001-smart-upi-interceptor`

**Created**: 2026-12-26

**Status**: Draft

**Input**: User description: "Baseline specification for ViramBachatPey (VBpay),
a smart UPI spend interceptor with 14 connected screens and four core tabs."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Onboarding and Trust Setup (Priority: P1)

A first-time user completes a concise onboarding flow, optionally answers a money-persona
quiz, and receives a privacy explanation before granting location or passive payment
notification access. The user can continue without optional permissions and understands
which information remains on the device.

**Why this priority**: Trust and permission comprehension are prerequisites for safe use
of a financial assistance experience.

**Independent Test**: A new user can complete onboarding, choose persona answers, and
accept or decline optional permissions without reaching the payment flow.

**Acceptance Scenarios**:

1. **Given** a new user opens the app, **When** the splash and three introductory cards
   finish, **Then** the app presents the optional money-persona quiz.
2. **Given** the quiz is presented, **When** the user selects a persona response or skips,
   **Then** the app stores the resulting persona or a neutral default and continues.
3. **Given** the privacy trust card is shown, **When** the user reviews it, **Then** the app
   explains location and passive payment notification access before asking for permission.
4. **Given** optional permissions are declined, **When** the user continues, **Then** the
   app remains usable with manual entry and clear limitations.

---

### User Story 2 - Scan, Assess, and Complete a UPI Payment (Priority: P1)

A user scans a merchant's UPI payment QR, enters or confirms the amount, adds a mood and
optional context, receives an instant risk assessment, and either cancels to save or
continues to a native UPI app. After returning to VBpay, the user confirms whether the
payment occurred so the transaction can be logged accurately.

**Why this priority**: This is the primary value path and the core spend-interception
experience.

**Independent Test**: A user can scan a valid payment QR, complete the risk check, choose
cancel or proceed, and confirm or reject the pending transaction after returning.

**Acceptance Scenarios**:

1. **Given** the user scans a valid UPI payment QR, **When** the QR is parsed, **Then** the
   app displays the merchant, amount, remaining daily budget, and a voice quick-log control.
2. **Given** the user enters an amount, **When** the amount, category, mood, and repeat-visit
   context are available, **Then** the app shows a live time-cost view and a 10-year savings
   mirror.
3. **Given** the user is over the daily budget or the impulse probability is greater than
   0.70, **When** the risk check completes, **Then** a full-screen non-blocking alert offers
   "Cancel & Save" as primary and "Proceed to Pay" as secondary.
4. **Given** the alert is displayed, **When** the user waits or takes no action, **Then** no
   timer or hard block changes the available actions.
5. **Given** the user chooses to proceed, **When** the app opens the UPI handoff, **Then**
   the user sees installed supported UPI apps with the amount and merchant prefilled.
6. **Given** the user returns after a handoff, **When** the pending confirmation appears,
   **Then** the user can confirm "Paid" or mark the payment cancelled.

---

### User Story 3 - Review Statements and Spend Patterns (Priority: P2)

A user reviews daily, weekly, monthly, and yearly spending, sees where spending occurred,
and identifies danger zones, commute versus leisure spending, burn rate, and day-of-week
patterns. The user can export a bank-style statement for a selected period.

**Why this priority**: Pattern visibility helps users understand behavior and supports
long-term savings decisions.

**Independent Test**: A user with transactions can switch periods, inspect the map and
forecast views, and export a readable statement.

**Acceptance Scenarios**:

1. **Given** transactions exist, **When** the user selects a period, **Then** the statements
   show totals, category breakdown, and geo-tagged entries for that period.
2. **Given** location-enabled transactions exist, **When** the user opens the spend map,
   **Then** the app shows the daily trail, danger-zone geofences, and cluster heatmap.
3. **Given** the user requests an export, **When** the period is selected, **Then** the app
   produces a bank-style PDF statement with the same period totals and entries.

---

### User Story 4 - Build Savings and Track Goals (Priority: P2)

A user sees no-spend streaks, calculates how skipped spending could grow through SIP,
visualizes a goal such as "Coffee to MacBook," reviews round-up savings, and tracks social
splits.

**Why this priority**: Turning avoided spending into visible progress reinforces the
save-more behavior.

**Independent Test**: A user can record a no-spend day, calculate a skipped-spend SIP,
update a goal, review round-ups, and record a social split.

**Acceptance Scenarios**:

1. **Given** the user completes a no-spend day, **When** the streak calendar is viewed,
   **Then** the streak and calendar state update.
2. **Given** the user enters a skipped-spend amount, **When** the SIP calculator runs,
   **Then** the app shows a projected 10-year savings outcome with assumptions visible.
3. **Given** the user selects a goal, **When** the user adds savings progress, **Then** the
   goal visualizer shows the remaining amount and progress.
4. **Given** a transaction qualifies for round-up savings, **When** the transaction is
   logged, **Then** the round-up shadow ledger records the difference without claiming it
   is a live bank transfer.

---

### User Story 5 - Receive Persona-Adaptive Coaching and Configure Privacy (Priority: P3)

A user asks the wallet coach questions, receives persona-adaptive nudges, and adjusts
daily budget, hourly income, Strict Mode, primary goal, passive notification access, and
logout.

**Why this priority**: Coaching and settings personalize the experience after the core
payment loop is established.

**Independent Test**: A user can ask a wallet question, receive an answer grounded in their
available wallet data, and update settings without affecting another user's data.

**Acceptance Scenarios**:

1. **Given** the user asks a wallet question, **When** the coach responds, **Then** the
   answer reflects available wallet data and the user's persona without exposing unrelated
   personal data.
2. **Given** the user enables passive payment notification access, **When** a supported
   payment notification arrives, **Then** the app parses only accepted payment messages
   locally and discards the raw message.
3. **Given** the user changes budget, income, Strict Mode, or primary goal, **When** the
   setting is saved, **Then** future evaluations and coaching use the updated values.
4. **Given** the user chooses logout, **When** confirmation succeeds, **Then** the app
   removes access to the current user's private wallet data.

---

### Edge Cases

- What happens when a scanned QR is malformed, not a UPI payment, or missing a merchant?
- How does the app handle a payment handoff when no supported UPI app is installed?
- What happens when the user returns from a UPI app without a definitive payment result?
- How does the app prevent duplicate transaction logging after repeated confirmation?
- What happens when location permission is unavailable or inaccurate?
- How does the app behave when a passive payment notification is from an unapproved app,
  contains no debit or credit keyword, or cannot be parsed?
- What happens when a voice quick-log cannot recognize English, Hinglish, or Telugu?
- How does the app handle a user who exceeds the daily budget by an amount larger than the
  configured limit?
- What happens if the risk service is unavailable during the instant risk check?
- How does the app preserve pending confirmation state when the app is interrupted or
  restarted?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide 14 connected screens numbered 01-14 and organize the
  primary experience into four core tabs: Home/Scan & Pay, Statements & Spend Map,
  Intelligence & Savings, and AI Coach & Persona. Profile & Settings MUST remain accessible
  from the app chrome.
- **FR-002**: The system MUST present a splash, three introductory cards, and an optional
  five-card money-persona quiz.
- **FR-003**: The persona quiz MUST support Impulse Sprinter, Social Spender, Comfort Buyer,
  and Balanced Saver outcomes and MUST allow the user to skip.
- **FR-004**: Before location or passive payment notification permission, the system MUST
  show a privacy trust pre-framing card explaining purpose and optionality.
- **FR-005**: The system MUST remain usable when optional location or notification
  permissions are declined.
- **FR-006**: The Home screen MUST show one hero remaining-daily-budget card, a
  Green-to-Amber-to-Red daily-limit ring, a saved-by-pausing counter, and a thumb-zone QR
  scan action.
- **FR-007**: The QR scanner MUST parse standard UPI payment QR strings and display an
  actionable error for invalid or unsupported QR content.
- **FR-008**: The scanner MUST show a floating remaining-budget pill and a bottom-right
  voice quick-log control.
- **FR-009**: The amount screen MUST show a large tabular-nums rupee input and an interactive
  Indian rupee note purse breakdown for ₹500, ₹200, ₹100, ₹50, ₹20, and ₹10.
- **FR-010**: The amount screen MUST show a live time-cost conversion and a 10-year savings
  mirror based on the entered amount.
- **FR-011**: The user MUST be able to select one mood from Stressed, Bored, Happy, Hungry,
  or Needed.
- **FR-012**: The system MUST infer category and repeat-visit context from merchant identity
  and location when available, and MUST allow correction by the user.
- **FR-013**: The amount screen MUST provide a 24-hour regret-check pin that is visible
  during the pending decision period.
- **FR-014**: The system MUST evaluate pre-payment impulse risk using the daily budget rules
  and an impulse probability.
- **FR-015**: The system MUST trigger a full-screen Red Alert Overlay when the amount exceeds
  100% of the daily budget OR impulse probability is greater than 0.70.
- **FR-016**: The Red Alert Overlay MUST use no countdown timer and MUST not hard-block
  payment.
- **FR-017**: The overlay MUST present "Cancel & Save" as primary and "Proceed to Pay" as
  secondary, and MUST show empowering warning copy, opportunity cost, and saved amount.
- **FR-018**: In Strict Mode, the system MUST allow an optional Emergency/Justification tag
  before proceeding.
- **FR-019**: The UPI handoff MUST list installed supported UPI apps, prefill the merchant
  and amount, and allow the user to choose one.
- **FR-020**: The pending confirmation loop MUST ask whether the user paid after returning
  from the UPI app and MUST offer "Yes, Log It" and "No, Cancelled".
- **FR-021**: The system MUST prevent duplicate logging when a pending transaction is
  confirmed more than once.
- **FR-022**: The statements view MUST support Daily, Weekly, Monthly, and Yearly periods
  and show period totals, category breakdown, and geo-tagged entries.
- **FR-023**: The spend map MUST show a daily trail, danger-zone geofences, cluster heatmap,
  commute-versus-leisure split, burn-rate forecast, and day-of-week radar.
- **FR-024**: The system MUST export a readable bank-style PDF statement for a selected
  period.
- **FR-025**: The savings view MUST show a no-spend-day streak calendar and allow the user
  to mark a no-spend day.
- **FR-026**: The skipped-spend calculator MUST show a 10-year projected savings outcome
  with assumptions visible.
- **FR-027**: The goal visualizer MUST support a goal, target amount, saved amount, and
  progress visualization.
- **FR-028**: The round-up shadow ledger MUST record round-up differences from qualifying
  transactions and MUST clearly identify them as non-live bank transfers.
- **FR-029**: The social split tracker MUST allow a user to record participants, amounts,
  settlement state, and reminders.
- **FR-030**: The wallet coach MUST answer conversational questions using available wallet
  data and persona-adaptive nudges.
- **FR-031**: The coach MUST not expose unrelated personal data or raw passive notification
  text.
- **FR-032**: The profile MUST allow daily budget, hourly income, Strict Mode, primary goal,
  and passive notification access to be changed.
- **FR-033**: Passive notification access MUST remain optional and allowlist only approved
  payment apps and messages containing debit or credit terms.
- **FR-034**: Accepted passive notification messages MUST be parsed locally into amount,
  merchant, direction, and timestamp, and the raw message MUST be discarded immediately.
- **FR-035**: The system MUST NOT read OTPs, personal SMS, personal chats, or unrelated
  notifications.
- **FR-036**: Voice quick logging MUST accept English, Hinglish, and Telugu input and
  provide a clear error when parsing fails.
- **FR-037**: The system MUST retain the user's persona, settings, transactions, merchant
  memory, round-up ledger, and social splits within the current user's account.
- **FR-038**: The system MUST show a clear demo-data indicator whenever mock or seeded
  information is displayed.
- **FR-039**: The system MUST preserve pending confirmation and current settings across an
  app interruption or restart.
- **FR-040**: The system MUST provide a logout action that revokes access to the current
  user's private wallet data.

### Key Entities

- **User**: Budget, hourly income, persona, Strict Mode, primary goal, permissions, and
  authentication state.
- **Transaction**: Amount, merchant, category, direction, timestamp, location, mood,
  repeat-visit context, risk result, and confirmation state.
- **Merchant Memory**: Merchant identity, category, repeat-visit count, and recent location
  context.
- **Round-Up Ledger**: Qualifying transaction, rounded amount, saved difference, and demo or
  live status.
- **Social Split**: Participants, amounts, settlement state, reminder state, and related
  transaction.
- **Persona**: Impulse Sprinter, Social Spender, Comfort Buyer, Balanced Saver, or neutral
  default.
- **Pending Confirmation**: Merchant, amount, handoff state, and paid/cancelled outcome.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 95% of first-time users can complete onboarding and reach the Home
  screen without assistance.
- **SC-002**: At least 90% of users can scan a valid UPI payment QR and reach the UPI app
  handoff on the first attempt.
- **SC-003**: 95% of valid payment QR scans produce a parsed merchant and amount within 2
  seconds of capture.
- **SC-004**: 100% of over-budget or probability-greater-than-0.70 cases show the full-screen
  alert with both actions and no timer.
- **SC-005**: At least 90% of users can complete the pending paid/cancelled confirmation
  after returning from a UPI app.
- **SC-006**: At least 95% of valid payment notifications are parsed locally into the four
  required fields without retaining raw text.
- **SC-007**: 100% of tested unrelated notifications, OTPs, personal SMS, and chat messages
  remain inaccessible to the listener.
- **SC-008**: At least 90% of users can locate and export a selected-period statement on the
  first attempt.
- **SC-009**: At least 85% of users can understand the savings projection and goal progress
  without explanation.
- **SC-010**: At least 90% of users report that the alert feels empowering and non-blocking
  in moderated usability sessions.
- **SC-011**: 100% of demo or seeded financial records are visibly labeled as demo data.
- **SC-012**: No duplicate transaction is created when the same pending confirmation is
  submitted repeatedly.

## Assumptions

- The target user is an Android user who has one or more supported native UPI apps
  installed.
- A payment can be completed only in the user's chosen native UPI app; VBpay does not
  directly execute a payment.
- Location, notification access, and voice capture are optional enhancements; core
  payment interception remains available without them.
- The default daily budget and hourly income are unset until the user provides values.
- A neutral persona is used if the optional persona quiz is skipped.
- A 10-year savings projection is illustrative and must show its assumptions.
- Supported payment notifications are limited to approved payment apps and debit or credit
  messages.
- Demo and seeded records are isolated from live account records and explicitly labeled.
