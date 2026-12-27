# Quickstart Validation

## Prerequisites

- Python 3.11+
- Android 11+ device or emulator
- Expo Dev Client or Bare CLI environment
- Supported UPI app installed for handoff validation
- Sarvam API credentials for live risk and coach checks

## 1. Start the API

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e .
cp .env.example .env
python -m app.main
```

Set `DATABASE_URL=sqlite:///./vbpay.db` for demo. Use a PostgreSQL URL for production.

## 2. Seed Demo Data

```bash
python scripts/seed_demo.py
```

Every seeded record MUST be marked demo data and visibly labeled in the mobile app.

## 3. Validate Backend

```bash
pytest tests/contract tests/integration tests/unit
```

Expected outcomes:

- `POST /api/evaluate-spend` returns a probability and alert decision.
- A provider failure produces `deterministic_fallback`.
- Repeated transaction submissions with the same idempotency key produce one record.
- Statements aggregate the selected period.

## 4. Start the Mobile App

```bash
cd mobile
npm install
npx expo run:android
```

## 5. Validate the Primary Payment Loop

1. Complete onboarding and decline optional permissions.
2. Open Home and scan a valid UPI QR.
3. Enter an amount and verify tabular rupee figures, note purse, time cost, mood, and
   repeat-visit context.
4. Trigger an over-budget or probability-greater-than-0.70 alert.
5. Confirm no timer appears and both actions remain available.
6. Choose Proceed and select an installed UPI app.
7. Return to VBpay and confirm Paid or Cancelled.
8. Repeat the confirmation and verify no duplicate transaction appears.

## 6. Validate Privacy Fallback

1. Enable the optional listener in Settings.
2. Send test notifications for approved and unapproved packages.
3. Verify approved debit/credit messages produce only `{amount, merchant, direction,
   timestamp}`.
4. Verify OTP, personal SMS, chat, unrelated package, and unrelated text are rejected.
5. Verify raw notification text is not present in logs or API requests.

## 7. Validate Statements and Savings

1. Add a location-enabled demo transaction.
2. Switch Daily, Weekly, Monthly, and Yearly statement periods.
3. Verify the spend map and category palette.
4. Export a PDF and verify totals and entries.
5. Create a no-spend day, goal, skipped-spend projection, and round-up record.

## 8. Validate Voice and Coach

1. Use English, Hinglish, and Telugu voice quick-log inputs.
2. Verify a parse failure produces a clear corrective message.
3. Ask the coach a wallet question and verify it uses only available wallet data.
4. Complete the persona quiz and verify persona-adaptive response changes.

## 9. Full Validation Script

```bash
cd backend
.venv/bin/pytest tests -q
.venv/bin/ruff check app tests scripts

cd ../frontend
npm test
npm run typecheck
npm run lint
npx expo export --platform android --output-dir /tmp/vbpay-final-export
```
