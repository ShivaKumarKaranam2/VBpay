# Data Model

## User

**Purpose**: Stores account settings and personalization.

**Fields**:
- `id`: UUID, primary key
- `daily_budget`: decimal, nullable until configured
- `hourly_income`: decimal, nullable
- `persona`: enum (`impulse_sprinter`, `social_spender`, `comfort_buyer`,
  `balanced_saver`, `neutral`)
- `strict_mode`: boolean
- `primary_goal`: string, nullable
- `notification_listener_enabled`: boolean
- `created_at`, `updated_at`: timestamps

**Validation**:
- Budget and income MUST be non-negative.
- Persona MUST be one of the allowed values.
- User settings MUST be isolated by account.

## Transaction

**Purpose**: Records confirmed payment decisions and spend context.

**Fields**:
- `id`: UUID, primary key
- `user_id`: UUID, foreign key
- `idempotency_key`: string, unique per user
- `amount`: decimal, positive
- `merchant`: string
- `merchant_upi_id`: string, nullable
- `category`: string
- `direction`: enum (`debit`, `credit`)
- `timestamp`: timestamp
- `latitude`, `longitude`: decimal, nullable
- `mood`: enum (`stressed`, `bored`, `happy`, `hungry`, `needed`)
- `repeat_visit_count`: integer
- `impulse_probability`: decimal, nullable
- `risk_reason`: string
- `confirmation_state`: enum (`pending`, `confirmed`, `cancelled`)
- `demo_data`: boolean

**Validation**:
- Amount MUST be greater than zero.
- Confirmed or cancelled transactions MUST have a final state.
- A repeated idempotency key MUST return the existing record.
- Demo data MUST be labeled in every user-facing representation.

**State transitions**:
- `pending` -> `confirmed`
- `pending` -> `cancelled`
- A terminal state MUST NOT transition to another terminal state.

## Merchant Cache

**Purpose**: Remembers merchant category and repeat visit context.

**Fields**:
- `id`: UUID
- `user_id`: UUID
- `merchant_upi_id`: string
- `merchant_name`: string
- `category`: string
- `repeat_visit_count`: integer
- `last_latitude`, `last_longitude`: decimal, nullable
- `last_seen_at`: timestamp

**Validation**:
- Merchant identity MUST be unique per user.
- Repeat visit count MUST be non-negative.
- User corrections MUST replace inferred category.

## Round-Up Ledger

**Purpose**: Tracks shadow savings without claiming live bank transfer.

**Fields**:
- `id`: UUID
- `user_id`: UUID
- `transaction_id`: UUID, foreign key
- `rounded_amount`: decimal
- `saved_difference`: decimal
- `status`: enum (`shadow`, `transferred`)
- `demo_data`: boolean
- `created_at`: timestamp

**Validation**:
- Saved difference MUST be non-negative.
- A shadow record MUST identify itself as non-live.
- `transferred` MUST require an explicit external transfer reference.

## Social Split

**Purpose**: Tracks shared expenses and settlement.

**Fields**:
- `id`: UUID
- `user_id`: UUID
- `transaction_id`: UUID, nullable
- `participants`: JSON list
- `amounts`: JSON list
- `settlement_state`: enum (`open`, `settled`)
- `reminder_state`: enum (`none`, `scheduled`, `sent`)
- `created_at`, `updated_at`: timestamps

**Validation**:
- Participant count and amount count MUST match.
- Sum of participant amounts MUST equal the split total.

## Pending Confirmation

**Purpose**: Preserves payment handoff state across app resume.

**Fields**:
- `id`: UUID
- `user_id`: UUID
- `merchant`: string
- `amount`: decimal
- `upi_uri`: string
- `handoff_started_at`: timestamp
- `confirmation_state`: enum (`pending`, `confirmed`, `cancelled`)
- `transaction_id`: UUID, nullable

**Validation**:
- A pending confirmation MUST survive app restart.
- Confirming the same pending record twice MUST return the existing transaction.

## Relationships

- User 1-to-many Transactions
- User 1-to-many Merchant Cache records
- Transaction 0-or-1 Round-Up Ledger record
- Transaction 0-or-many Social Splits
- Pending Confirmation 0-or-1 Transaction
