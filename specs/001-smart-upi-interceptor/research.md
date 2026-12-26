# Research: Smart UPI Spend Interceptor

## Decision: Use Expo Camera for the baseline

**Decision**: Use `expo-camera` for the baseline scanner, with `react-native-vision-camera`
as an optional replacement only if measured QR latency or frame-processing needs require it.

**Rationale**: Expo Camera reduces setup complexity for the hackathon baseline while
supporting Android camera permission and QR capture. The plan keeps the scanner adapter
isolated so a later camera replacement does not change the payment flow.

**Alternatives considered**:
- `react-native-vision-camera` immediately: stronger frame-processing control but higher
  native setup and validation cost.
- Manual camera/native integration: unnecessary complexity for the baseline.

## Decision: Use native Android UPI intent handoff

**Decision**: Discover supported installed apps, construct a standard UPI URI, and launch
the selected app using `react-native-upi-launcher` and `Linking.openURL`.

**Rationale**: This follows the constitution's zero-api-dependency requirement and avoids
claiming direct NPCI access or using a paid gateway.

**Alternatives considered**:
- Paid payment gateway: prohibited.
- Direct NPCI API integration: unsupported and explicitly prohibited.
- In-app payment execution: not allowed by the requested architecture.

## Decision: Keep notification parsing in an isolated native module

**Decision**: Implement a Kotlin regex module for `NotificationListenerService` that checks
package allowlist and debit/credit keyword before parsing. It emits only `{amount, merchant,
direction, timestamp}` and immediately discards raw text.

**Rationale**: The strict allowlist and local parse boundary satisfy the privacy constitution
and limit the data surface.

**Alternatives considered**:
- Reading all notifications: prohibited.
- Sending raw text to the backend or LLM: prohibited.
- Passive listener as a mandatory requirement: rejected because permission is optional.

## Decision: Use an OpenAI-compatible Sarvam client with deterministic fallback

**Decision**: Point the OpenAI-compatible SDK at the Sarvam AI base URL, use `sarvam-prism`
for risk scoring, validate probability output, and fall back to deterministic budget-and-mood
rules when the service fails or returns invalid data.

**Rationale**: This preserves the requested model route while keeping the payment loop usable
during a provider outage.

**Alternatives considered**:
- Provider-only risk scoring: creates a blocking outage.
- A fixed probability for all users: not explainable or responsive to context.
- Direct provider-specific SDK: inconsistent with the requested OpenAI-compatible approach.

## Decision: Use SQLAlchemy with SQLite and PostgreSQL-compatible models

**Decision**: Use SQLAlchemy models, SQLite for development/demo, and environment-based
database URLs for PostgreSQL deployment.

**Rationale**: This supports the hackathon demo and preserves production portability.

**Alternatives considered**:
- SQLite-only schema: would not satisfy PostgreSQL-ready requirement.
- PostgreSQL-only local setup: increases demo setup cost.

## Decision: Persist pending confirmation in mobile storage

**Decision**: Store the pending handoff record locally and synchronize confirmation to the
backend with an idempotency key.

**Rationale**: Pending confirmation must survive app interruption and avoid duplicate
transactions.

**Alternatives considered**:
- Backend-only pending state: unavailable if the app is interrupted before sync.
- No persistence: violates resume behavior.

## Decision: Generate PDFs with expo-print

**Decision**: Build statement HTML from normalized period data and render it through
`expo-print`.

**Rationale**: This uses the requested library and keeps PDF layout consistent with the
selected statement period.

**Alternatives considered**:
- Native PDF generation: higher platform complexity.
- A backend PDF service: unnecessary for the baseline and may duplicate presentation logic.
