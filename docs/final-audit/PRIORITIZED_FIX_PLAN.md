# Prioritized correction plan

Estimates are qualitative, not delivery commitments. All implementation requires developer approval; no changes were made.

| Priority | Defects | Project/files | Minimal work and dependencies | Complexity | Regression evidence required |
| --- | --- | --- | --- | --- | --- |
| P0 release blockers | BUG-001, BUG-002, BUG-003, BUG-004 | Backend Order.service.ts; frontend Basket.tsx | Agree authoritative pricing, currency precision, valid transitions and point semantics before implementation; make state/points atomic. | High | Isolated order API tests, changed-client-price rejection, decimal boundaries, transition retry/concurrency, UI/order total agreement. |
| P0 checkout reliability | BUG-005, BUG-007, BUG-011 | Frontend Products.tsx, Basket.tsx, useBasket.ts, ContextProvider.tsx | Handle absent images and invalid local cache; use latest-state basket updates. Can proceed independently of order arithmetic after interface agreement. | Medium | Empty images, batched updates, invalid/valid storage and checkout browser flow. |
| P1 core functionality | BUG-006 | Frontend ProductService and existing product/home components | Approve scope for Like/Unlike controls and backend-confirmed state; depends on engagement index/readiness review. | High | Auth/guest, repeated/pending/error, multi-view synchronization and replica-set persistence. |
| P1 API and error handling | BUG-008, BUG-009, BUG-010 | Product.service.ts backend; Products.tsx/ChosenProduct.tsx frontend | Agree existing 404 versus empty contract; separate failures and not-found/loading states. | Medium | No results, 404 vs 500, search clearing, network failure, stale detail response. |
| P2 UX/accessibility | No confirmed browser defect IDs | Frontend CSS and EJS | Obtain browser evidence at requested widths, keyboard, contrast and feedback; address only verified findings. | Unknown | Screenshots, keyboard/modal tests and actual customer/admin flows. |
| P3 test/code quality | BUG-012; observed timeout | src/App.test.tsx, Products.test.tsx | Align test route/fixture; investigate timeout without masking it or weakening assertions. Review deprecations and logs separately. | Low–medium | Full exact test command on stable environment; rerun isolated product test and check no new warnings. |

Additional pre-release investigations: transaction/failure-injection behavior for order plus OrderItem writes; authentication token lifetime, cookie/CORS/CSRF and upload controls; engagement index readiness and historical counters; dependency and platform review; backup/recovery and operational controls. These are risks/unverified areas, not asserted completed fixes.
