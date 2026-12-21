# F24 — Product Views and Likes frontend audit

## Findings and corrections

- Concurrent product responses could overwrite newer backend-confirmed Like or View data. The existing products Redux slice now records request revisions and confirmed engagement; list and detail responses merge newer confirmed values before updating the existing home and products representations. Public counters remain backend-sourced.
- Personalized Like flags could remain in cached products after authentication changed. The app clears those flags when the authenticated member changes and reloads personalized data. Guest controls do not display a previous member's filled heart. A 401 from a Like request invalidates the stale session and opens the existing sign-in interface.
- Product requests could run while the HttpOnly-cookie session was still being restored; StrictMode could also duplicate in-flight requests. Product fetching waits for session restoration and equivalent in-flight requests are shared within the same session and engagement-data generation. Size and type changes do not request product details.
- The previous detail-page 500 fallback scanned the catalog, which could conceal a backend failure. The detail page now reports the error and allows a retry; it does not substitute catalog data or increment views itself.
- Product and engagement result interfaces now reflect the backend's JSON contract. Product responses and Like results are validated, including nonnegative safe-integer counters, matching IDs and boolean Like state. Uppercase hexadecimal URL IDs are normalized to the backend's canonical lowercase IDs. A failed or invalid mutation response does not update Redux.
- Failed sign-in attempts previously advanced the session version even though the session had not changed, potentially invalidating an unrelated in-flight response. The version now advances after a successful authentication change, or when a session is explicitly invalidated.

The existing Best Seller IDs and order were retained. Its products are retrieved through the list endpoint, which does not record views. The Menu card heart is a noninteractive Like count; the existing interactive Like buttons are on Best Seller, New Menu and ChosenProduct. They all use the shared hook.

## Backend contract and limits

Inspected `docs/b19-engagement-audit/AUDIT_REPORT.md`, `API_CONTRACT.md`, `TEST_RESULTS.md`, the backend product/controller/routes and authentication middleware. The frontend uses credentialed `GET /product/all`, credentialed `GET /product/:productId`, and credentialed `POST` or `DELETE /product/:productId/like`. The mutation has no request body and uses the backend `{ result: { productId, productLikes, isLiked } }` wrapper. The list wrapper is `{ products: [...] }`; a documented no-data 404 becomes an empty list. Product/detail responses use the backend counters and personalized `isLiked` value.

No frontend/backend contract mismatch was found in the inspected implementation. The backend requires an allowed browser Origin or Referer for mutations and authenticated detail reads; a rejected origin can return a plain-text 403. Production deployments must configure `ALLOWED_ORIGINS`. The backend audit report describes an earlier unready database state; the read-only audit performed during F24 found both required unique indexes, nine products, no missing or mismatched counters and no duplicate, orphan or malformed engagement records. The configured readiness flag was enabled. Runtime behavior for a signed-in live account was not tested in this task.

No backend files, database records, indexes or environment settings were changed during F24. The audit script only read the configured database. No live Like, Unlike or authenticated detail write was sent.

## Verification

| Check | Status | Evidence |
| --- | --- | --- |
| Guest Like and page preservation | PASS | Mocked component tests verify sign-in opens, no Like request is sent, navigation does not change, and a selected product option is retained. |
| Like, Unlike, failures and rapid clicks | PASS | Mocked tests verify methods, response values, failed-request state, invalid negative responses and the shared in-flight lock. |
| Redux synchronization and stale reads | PASS | Tests cover all existing product representations, older list responses, session-scoped data and View synchronization. |
| Session refresh and account change | PASS | Mocked tests cover HttpOnly-session restoration, logout, another account and a delayed response from the prior account. |
| Product navigation and variants | PASS | Mocked tests cover switching IDs, ignoring an old response, StrictMode detail deduplication and no additional detail request for size/type selection. |
| Best Seller selection and View behavior | PASS | Fixed-ID list tests preserve order and verify no detail request is used for selection. Backend's isolated audit covers its view idempotence. |
| Relevant frontend tests | PASS | 12 suites, 52 tests passed. Two additional product-service contract tests passed; 17 unrelated tests were skipped by the test-name filter. |
| `yarn tsc --noEmit` | PASS | Exit code 0. |
| `yarn build` | PASS | Exit code 0; optimized production build compiled successfully. |
| Full frontend test suite | FAIL | Before the final guest-selection regression test was added, 20 suites / 96 tests passed and 6 suites / 48 tests failed. Failures remain in `App.test.tsx`, orders, user page, additional home sections, legacy basket tests and the order portion of `services.test.ts`. Examples include assertions for pre-English UI text, prior page controls and an outdated order payload. The broad App suite includes legacy product/detail assertions and emits React `act` warnings. These failures were not suppressed or treated as F24 passes. |
| Browser Network and signed-in live session | BLOCKED | No browser was available. Requests and mutations were verified with mocks or the previously documented isolated backend tests, not a live user session. |

Yarn also reported an unwritable preferred cache/global folder and a parent package without a license field; it selected a writable cache and both requested commands succeeded. Expected failure-path tests logged their simulated request errors.

## Files changed for F24

- Runtime: `src/app/App.tsx`, `src/app/hooks/useProductLike.ts`, `src/app/service/MemberService.ts`, `src/app/service/ProductService.ts`, `src/app/screen/homePage/{index.tsx,slice.ts,ProductCard.tsx,PopularDishes.tsx}`, `src/app/screen/productsPage/{ChosenProduct.tsx,Products.tsx,slice.ts,engagement.ts}`, and `src/lib/types/{product.ts,like.ts,screen.ts}`.
- Tests: `src/app/App.engagement.test.tsx`, `src/app/context/ContextProvider.test.tsx`, `src/app/service/{MemberService.engagement.test.ts,ProductService.engagement.test.ts}`, `src/app/screen/homePage/{index.test.tsx,ProductCard.f21.test.tsx}`, `src/app/screen/productsPage/{ChosenProduct.test.tsx,Products.test.tsx,engagement.test.ts}`, `src/app/services.test.ts`, `src/app/store.test.tsx`, and `src/lib/productOptions.test.ts`.
- This report: `docs/f24/REPORT.md`.
