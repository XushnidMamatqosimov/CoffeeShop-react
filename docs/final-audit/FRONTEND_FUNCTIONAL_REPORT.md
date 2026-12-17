# F15.3 functional test matrix

The table counts grouped audit areas and includes source-based checks, while the test runner counts individual executed cases. A source inspection never implies a live-browser or live-backend pass. Test suite results are below the table.

| ID | Result | Scope | Evidence |
| --- | --- | --- | --- |
| INIT | PASS | Mocked React/provider and routing smoke tests | src/App.test.tsx; src/app/MaterailTheme/index.test.tsx |
| REDUX | PASS | Reducer, actions, selectors and typed hooks with synthetic fixtures | src/app/store.test.tsx |
| CONTEXT | PASS | Guest/restored state and setter tests | src/app/context/ContextProvider.test.tsx; mocked cookie |
| AUTH | PASS | Login, signup, logout and failure components with mocked Axios | src/App.test.tsx |
| NAV | PASS | Home/other navbar and account menu with mocks | src/App.test.tsx |
| HOME | PASS | Home data dispatch, empty states, carousel and StrictMode request tests | src/app/screen/homePage/*.test.tsx |
| CATALOG | PASS | Search, sorting, pagination and Redux rendering with mocks | src/app/screen/productsPage/Products.test.tsx |
| DETAIL-RACE | PASS | Different product ID and stale response guard with mocks | src/app/screen/productsPage/ChosenProduct.test.tsx |
| BASKET-CORE | PASS | Add, remove, persistence and checkout success/failure under mocks | src/app/hooks/useBasket.test.ts; src/App.test.tsx |
| ORDER-UI | PASS | Status loading, confirmations, failures, account switching and stale responses using mocks | src/app/screen/ordersPage/index.test.tsx |
| PROFILE | PASS | Mocked image preview, profile persistence and account-switch safeguards | src/app/screen/userPape/index.test.tsx |
| HELP | PASS | Mocked/component terms, FAQ and demonstration-only contact | src/app/screen/helpPage/index.test.tsx |
| SERVICES | PASS | Mock Axios URL, body, wrappers, credentials and errors | src/app/services.test.ts |
| TSC | PASS | yarn tsc --noEmit exit 0 | F15_3_evidence/yarn-tsc.log |
| BUILD | PASS | yarn build exit 0, zero ESLint warnings | F15_3_evidence/yarn-build.log |
| TEST-FIXTURE | FAIL | Full-suite nested detail test uses mismatched URL and product fixture ID | F15_3_evidence/yarn-test.log; src/App.test.tsx:22,187 |
| BASKET-DEC-1 | FAIL | 99.99 subtotal displays 105.0 rather than 104.99 | F15_3_evidence/audit-basket.log |
| BASKET-DEC-2 | FAIL | 100.01 subtotal displays 100.0 rather than 100.01 | F15_3_evidence/audit-basket.log |
| BASKET-IMAGE | FAIL | Synthetic product with undefined image throws TypeError in Basket | F15_3_evidence/audit-basket.log |
| DETAIL-ERROR | FAIL | Rejected detail request results in an empty component and no alert | F15_3_evidence/audit-detail.log |
| BASKET-BATCH | FAIL | Existing passing regression test confirms first update lost in one React batch | src/app/hooks/useBasket.test.ts:55-59 |
| CACHE-JSON | FAIL | Existing tests confirm malformed member or basket JSON throws on initialization | src/app/hooks/useBasket.test.ts:48; src/app/context/ContextProvider.test.tsx:69 |
| LIKE-UI | BLOCKED | Like/unlike interaction tests cannot execute: no frontend controls or service methods | source inspection, src/app/service/ProductService.ts |
| BROWSER | BLOCKED | Browser rendering, console, request and visual runtime checks | No browser available from browser plugin |
| LIVE-INTEGRATION | BLOCKED | Live authentication, API and database integration | No running frontend/backend on requested ports; no isolated live database configured for this run |
| E2E-ORDERS | BLOCKED | Real navigation and isolated account order lifecycle | Mocked tests and F15.2 synthetic backend tests are not current end-to-end evidence |
| ENGAGEMENT-LIVE | BLOCKED | Authenticated Like/Unlike and views persistence in current frontend | No isolated running integration; frontend controls absent |
| BROWSER-HISTORY | BLOCKED | Browser back/forward, refresh and network timing | No browser available |
| A11Y-VISUAL | BLOCKED | Visual keyboard focus, contrast and responsive behavior | No browser available |
| SKIP-REAL-DATA | SKIPPED | Developer database records and real account interactions | Intentionally avoided to preserve data |

Full suite command `CI=true yarn test --watchAll=false`: exit 1; 15 suites (14 passed, 1 failed), 109 tests (108 passed, 1 failed, 0 skipped), 0 snapshots. The failure is `src/App.test.tsx`, “nested product route and divider retain the original layout”: unable to find heading `Product Detail`. The test routes to `/products/example`, while its mocked product has `_id: coffee-1`; `ChosenProduct.tsx:48` hides a response whose ID does not match. Other matching-ID detail tests pass. This establishes a fixture mismatch, not a proven live product-route failure.

Passed suite files: `src/app/store.test.tsx`, `src/app/screen/productsPage/ChosenProduct.test.tsx`, `src/app/screen/homePage/additionalSections.test.tsx`, `src/app/components/divider/index.test.tsx`, `src/app/hooks/useBasket.test.ts`, `src/app/screen/homePage/index.test.tsx`, `src/app/MaterailTheme/index.test.tsx`, `src/app/screen/ordersPage/index.test.tsx`, `src/app/services.test.ts`, `src/app/context/ContextProvider.test.tsx`, `src/app/components/headers/Basket.test.tsx`, `src/app/screen/userPape/index.test.tsx`, `src/app/screen/helpPage/index.test.tsx`, and `src/app/screen/productsPage/Products.test.tsx`. Console logs from intentionally rejected mocked requests are captured in the full log; they are not proof of a browser runtime error.

Two additional independent audit suites ran in a temporary copy with synthetic fixtures and installed dependencies: `audit-basket` exit 1, 6 tests: 3 passed / 3 failed; `audit-detail` exit 1, 1 test: 0 passed / 1 failed. Across all three commands: **116 executed test cases: 111 passed, 5 failed, 0 skipped**. No live requests or database mutations were performed. The temporary tests are reproduced as `.txt` evidence so Jest does not discover them as project tests.

`yarn tsc --noEmit` exited 0 with no TypeScript errors. `yarn build` exited 0, “Compiled successfully”, with **0 ESLint warnings** and no missing import/dependency errors. The prior F15.1A three Hook warnings remain resolved. Yarn warned about an ancestor package license field, unavailable preferred cache, and unavailable global folder; it used a writable temporary cache. Production output: main JS 294.79 kB gzip, CSS 10.09 kB, chunk 1.79 kB.

No browser was available from the browser plugin, after discovery and troubleshooting. Ports 5001 and 5002 had no listening processes when checked. The app was not started and no live backend or database was accessed. Runtime, browser, and integration claims are BLOCKED; component results below use Jest/jsdom and mocked responses.

F15.2 report exists in the backend checkout. Standalone F15.1 and F15.1A report files were not found; earlier conversation records describe successful builds and the three Hook corrections. F15.2 found a 404 empty-product result, duplicate backend PROCESS points and basket decimal mismatch. Current source still shows the backend 404 and repeated PROCESS behavior; the current Products component now clears products on a failed request, so the old claim that it necessarily retains the old list no longer applies. The backend findings were not re-executed against a live database in F15.3. Existing developer changes were preserved.
