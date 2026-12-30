CREATE TABLE checkout_attempt (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 tenant_id BIGINT NOT NULL,
 customer_id BIGINT NOT NULL,
 order_id TEXT NOT NULL,
 idempotency_key TEXT NOT NULL,
 request_fingerprint TEXT NOT NULL,
 amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
 currency CHAR(3) NOT NULL,
 provider_reference TEXT,
 state TEXT NOT NULL CHECK (state IN ('PENDING','NOT_SUBMITTED','UNKNOWN','SUCCEEDED','DECLINED')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 version BIGINT NOT NULL DEFAULT 0,
 next_check_at TIMESTAMPTZ,
 reconciliation_attempts INT NOT NULL DEFAULT 0,
 claim_until TIMESTAMPTZ,
 claim_token UUID,
 UNIQUE (tenant_id,customer_id,idempotency_key)
);
CREATE TABLE checkout_outbox (
 event_id UUID PRIMARY KEY,
 attempt_id BIGINT NOT NULL REFERENCES checkout_attempt(id),
 event_type TEXT NOT NULL,
 payload JSONB NOT NULL,
 published_at TIMESTAMPTZ,
 UNIQUE (attempt_id,event_type)
);

-- Bind verified provider evidence, tenant, expected version and attempt ID.
-- Only unresolved states can transition here. A duplicate does not insert an event.
-- DECLINED uses a separate corresponding transition/event type.
WITH changed AS (
 UPDATE checkout_attempt
 SET state = 'SUCCEEDED', version = version + 1, updated_at = now()
 WHERE id = :attempt_id AND tenant_id = :tenant_id
   AND version = :expected_version AND state IN ('PENDING','UNKNOWN')
 RETURNING id
)
INSERT INTO checkout_outbox(event_id,attempt_id,event_type,payload)
SELECT :event_id,id,'PAYMENT_SUCCEEDED',:payload::jsonb FROM changed;
