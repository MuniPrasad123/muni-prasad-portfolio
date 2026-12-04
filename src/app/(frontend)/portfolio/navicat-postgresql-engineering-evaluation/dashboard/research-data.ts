export const researchExperiments = [
  {
    "id": "NAV-R001",
    "title": "SARGability and date filters",
    "metric": "0.083 ms → 0.074 ms median",
    "scope": "Five alternating pairs. The timing ranges overlapped, so the observed difference does not establish a reliable timing gain.",
    "plan": "Both plans used an index-only scan. The timestamp range moved from a separate DATE Filter into Index Cond.",
    "before": "SELECT order_id, created_at, status, total_amount\nFROM navicat_phase1a.orders\nWHERE customer_id = 42\n  AND DATE(created_at AT TIME ZONE 'UTC') >= DATE '2026-10-30'\n  AND DATE(created_at AT TIME ZONE 'UTC') < DATE '2026-11-02'\nORDER BY created_at DESC, order_id DESC\nLIMIT 20;",
    "after": "SELECT order_id, created_at, status, total_amount\nFROM navicat_phase1a.orders\nWHERE customer_id = 42\n  AND created_at >= TIMESTAMPTZ '2026-10-30 00:00+00'\n  AND created_at <  TIMESTAMPTZ '2026-11-02 00:00+00'\nORDER BY created_at DESC, order_id DESC\nLIMIT 20;",
    "evidence": [
      [
        "Before: separate DATE Filter",
        "date-filter.png"
      ],
      [
        "After: timestamp range in Index Cond",
        "date-index-condition.png"
      ]
    ]
  },
  {
    "id": "NAV-R002",
    "title": "Composite covering index",
    "metric": "278.733 ms → 0.464 ms",
    "scope": "Single runs. Shared buffer hits fell from 9,019 to 4.",
    "plan": "The baseline used a parallel sequential scan, sort, and Gather Merge. With the covering index, Index Only Scan fed the Limit directly.",
    "before": "SELECT order_id, created_at, status, total_amount\nFROM navicat_phase1a.orders\nWHERE customer_id = 42\n  AND created_at >= TIMESTAMPTZ '2026-10-30 00:00+00'\n  AND created_at <  TIMESTAMPTZ '2026-11-02 00:00+00'\nORDER BY created_at DESC, order_id DESC\nLIMIT 20;",
    "after": "CREATE INDEX idx_orders_customer_created_id\nON navicat_phase1a.orders (customer_id, created_at DESC, order_id DESC)\nINCLUDE (status, total_amount);",
    "evidence": [
      [
        "Compare the analyzed plans",
        "covering-index-plans.png"
      ]
    ]
  },
  {
    "id": "NAV-R003",
    "title": "Deep OFFSET and keyset pagination",
    "metric": "977.196 ms → 15.566 ms",
    "scope": "Single runs. Scan output fell from 100,020 to 20 rows. Cursor discovery took 110.917 ms and was measured separately.",
    "plan": "Both plans used an index-only scan. Keyset put the previous page’s timestamp and order ID into the index condition.",
    "before": "SELECT order_id, created_at, status, total_amount\nFROM navicat_phase1a.orders\nWHERE customer_id = 42\n  AND created_at >= TIMESTAMPTZ '2026-10-30 00:00+00'\n  AND created_at <  TIMESTAMPTZ '2026-11-02 00:00+00'\nORDER BY created_at DESC, order_id DESC\nLIMIT 20 OFFSET 100000;",
    "after": "SELECT order_id, created_at, status, total_amount\nFROM navicat_phase1a.orders\nWHERE customer_id = 42\n  AND created_at >= TIMESTAMPTZ '2026-10-30 00:00+00'\n  AND created_at <  TIMESTAMPTZ '2026-11-02 00:00+00'\n  AND (created_at, order_id) <\n      (TIMESTAMPTZ '2026-10-31 06:25:00+00', 10365188)\nORDER BY created_at DESC, order_id DESC\nLIMIT 20;",
    "evidence": [
      [
        "Before: deep OFFSET plan",
        "offset-plan.png"
      ],
      [
        "After: keyset plan",
        "keyset-plan.png"
      ]
    ]
  }
]
