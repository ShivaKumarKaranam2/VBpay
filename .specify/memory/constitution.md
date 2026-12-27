<!--
Sync Impact Report:
- Version change: 1.0.0 → 1.1.0
- Modified principles:
  - Principle 1 → I. Non-Blocking Emergency-First UX
  - Principle 2 → II. Zero-API-Dependency UPI Interception
  - Principle 3 → III. Strict On-Device Privacy (Passive Fallback)
  - Principle 4 → IV. Low-Latency & Low-Token AI Routing (Sarvam AI)
  - Principle 5 → V. Fintech UI Craft
  - Principle 4 expanded: Sarvam-only model routing replaces the prior non-Sarvam route
- Added principles:
  - VI. Simplicity & Hackathon Reliability
- Removed sections: None
- Added sections: Additional Constraints; Development Workflow
- Follow-up TODOs: None
-->

# ViramBachatPey (VBpay) Constitution

## Core Principles

### I. Non-Blocking Emergency-First UX

The application MUST NEVER use countdown timers or hard blocks before a UPI payment.
When the user is over their daily budget OR Sarvam Prism impulse probability is greater
than 0.70, the application MUST display a full-screen Red Alert Overlay with two instant
actions:

- **Cancel & Save** MUST be the primary action.
- **Proceed to Pay** MUST be the secondary action for emergencies.

This rule preserves user agency while making the save-more decision visible at the exact
moment of risk. The overlay MUST NOT delay payment with a timer or prevent an emergency
payment.

### II. Zero-API-Dependency UPI Interception

The application MUST NOT integrate paid payment gateways or claim direct NPCI APIs.
It MUST intercept standard Indian UPI QR strings in the form
`upi://pay?pa=...&pn=...&cu=INR` and hand them off through the native Android UPI Intent
flow using `react-native-upi-launcher` and `Linking.openURL`.

Android 11+ `<queries>` declarations MUST be present for the UPI apps that the application
needs to launch. This approach keeps payment execution on the user's chosen native UPI app
without adding a paid gateway or unsupported direct NPCI integration.

### III. Strict On-Device Privacy (Passive Fallback)

The optional Android `NotificationListenerService` MUST strictly allowlist ONLY the payment
apps PhonePe, GPay, Paytm, and BHIM and notification messages containing "debited" or
"credited".

The listener MUST NOT read OTPs, personal SMS, or personal chats. It MUST parse accepted
notifications locally into exactly `{amount, merchant, direction, timestamp}` and discard
the raw notification string immediately. Raw notification text MUST NOT be uploaded to the
FastAPI backend or any LLM.

This passive fallback exists only for accepted payment notifications; all other messages
MUST remain inaccessible to the application.

### IV. Low-Latency & Low-Token AI Routing (Sarvam AI)

The application MUST route pre-payment impulse-risk scoring to `sarvam-prism`, which MUST
return a probability output with ₹0 output tokens.

Conversational coaching and database tool-calling MUST route to `sarvam-105b`. Deep SIP and
wealth plans MUST route to a Sarvam deep-plan model, currently `sarvam-105b`. Voice
quick-logging in English, Hinglish, and Telugu MUST route to Sarvam STT. Only Sarvam
models MUST be used for AI routing.

Each routing decision MUST be made by task type so that low-latency risk checks remain
separate from conversational, planning, and voice workloads.

### V. Fintech UI Craft

Every ₹ currency figure, limit, and statement MUST use
`fontVariant: ['tabular-nums']`.

Green, Amber, and Red states MUST pair their color with an icon and a crisp text label;
color MUST NEVER be the sole state indicator.

QR Scan, Voice Mic, Pay, and Cancel controls MUST remain in the bottom 35% of the screen.
Home, Statements, Map, and PDF exports MUST use one consistent category color-dot palette.

These rules make financial values stable, states understandable, actions reachable, and
category meaning consistent across every user-facing surface.

### VI. Simplicity & Hackathon Reliability

Backend endpoints MUST remain clean and modular, with FastAPI and SQLAlchemy. SQLite MUST
be used for the demo and the data model MUST remain PostgreSQL-ready.

Mock or stubbed data MUST NEVER be leaked as live bank data. Demo seed scripts MUST be clearly
separate from production data paths and explicitly identify demo data.

This separation keeps the hackathon demo reliable without misrepresenting simulated financial
activity as live banking information.

## Additional Constraints

- UPI interception MUST use the native Android UPI Intent flow and MUST NOT depend on a paid
  payment gateway.
- The passive notification listener MUST remain optional and MUST enforce the strict
  allowlist and local parsing rules in Principle III.
- AI routing MUST follow the task-specific model assignments in Principle IV.
- Financial UI values and state indicators MUST follow the requirements in Principle V.

## Development Workflow

- Changes to a principle MUST be reviewed against the testable requirements in that
  principle before merge.
- Runtime behavior MUST be verified with focused tests or executable checks for the affected
  UPI, privacy, AI-routing, UI, and backend paths.
- Demo seed scripts MUST be isolated from production paths and reviewed for clear demo
  labeling.
- Any amendment MUST document the rationale, update the constitution version, and include a
  migration plan when existing behavior must change.

## Governance

This constitution supersedes all other project practices. Amendments require a documented
rationale, an explicit approval, and a migration plan for any existing behavior that must
change.

The constitution MUST be reviewed for compliance during every pull request and design
review. A violation MUST be resolved or explicitly waived by the project approver before
merge. Complexity MUST be justified against the principles; simpler solutions MUST be
preferred when they satisfy the same requirements.

**Version**: 1.1.0 | **Ratified**: 2026-12-26 | **Last Amended**: 2026-12-27
