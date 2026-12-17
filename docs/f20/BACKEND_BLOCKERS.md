# Backend and verification blockers

- Backend source checks inventory at order creation but does not atomically reserve or deduct it; simultaneous orders can exceed available stock. This requires a backend inventory lifecycle, not fabricated frontend counts.
- Authenticated product detail and engagement writes depend on `B18_ENGAGEMENT_READY`, required unique indexes and transaction-capable MongoDB. Configuration was not verified live.
- `docs/b19.1/DATABASE_COMPATIBILITY_REPORT.md` records, as of its own audit, legacy `DESSERT` and `COLD_DRINKS` categories and products without options. Administrators must individually classify and review legacy data; no current database audit or migration was performed here. Old B19 per-option stock needs a separately approved allocation plan.
- Product-list endpoint returns 404 for empty results and has no total count; frontend handles the documented empty message and uses a next-page heuristic. A full page can still lead to an empty next page.
- Contact delivery and Payco/KakaoPay are not implemented. No new payment provider was added.
- No reachable isolated frontend/backend test environment and no available in-app browser were confirmed. Real customer workflows, screen sizes and current database content remain unverified. No shared-database writes were attempted.
