# Consolidated defect register

1 critical, 6 high, 4 medium and 1 low; 12 unique open confirmed findings. Overlapping F15.2–F15.4 findings were deduplicated; statuses are OPEN.

## BUG-001 — Client-supplied order price is trusted (CRITICAL)

- **Application/component:** Backend order creation; **files:** `CoffeeShop/src/controller/order.controller.ts:12-18; CoffeeShop/src/model/Order.service.ts:23-40`.
- **Affected functionality and steps:** In the F15.4 isolated harness create a product with price 25, then submit an order with the same product ID at 25 and 49.99.
- **Expected:** Server validates or obtains the authoritative price for each product.
- **Actual:** The HTTP 201 response and returned total used the submitted 49.99; no product price lookup exists in createOrder. This establishes a mismatch, not a test of every possible malicious price.
- **Evidence:** F15_4_evidence/api-harness.txt API-CREATE/API-ORDER; api-results.json API-ORDER; current source
- **Minimal correction:** Validate product ID, quantity and server-side price against approved business rules; discuss any API contract implications before implementation.
- **Regression:** Isolated tests for changed client prices, valid prices, product status and quantities.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-002 — Repeated PROCESS awards extra points (HIGH)

- **Application/component:** Backend order lifecycle; **files:** `CoffeeShop/src/model/Order.service.ts:77-95`.
- **Affected functionality and steps:** Submit PROCESS twice for a synthetic PAUSE order.
- **Expected:** One valid transition awards one point.
- **Actual:** F15.4 second request increased points from 1 to 2; previous F15.2 also observed DELETE → PROCESS accepted.
- **Evidence:** F15_4_evidence/api-results.json API-POINTS; backend F15.2 ORDER-04
- **Minimal correction:** Guard allowed prior statuses and make the transition and point award atomic/idempotent.
- **Regression:** Retry, concurrency, invalid transitions and persistence tests on isolated replica set.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-003 — Backend order totals retain floating-point artifacts (HIGH)

- **Application/component:** Backend order total; **files:** `CoffeeShop/src/model/Order.service.ts:25-33`.
- **Affected functionality and steps:** Order two items at 25 and one at 49.99, with 5 delivery.
- **Expected:** Total 104.99 under the requested currency convention.
- **Actual:** F15.4 API returned 104.99000000000001.
- **Evidence:** F15_4_evidence/api-results.json API-ORDER
- **Minimal correction:** Agree monetary precision and use decimal-safe arithmetic at approved boundaries.
- **Regression:** Fractional line sums, threshold boundaries and stored total regression.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-004 — Basket rounds displayed totals to one decimal (HIGH)

- **Application/component:** Frontend basket; **files:** `src/app/components/headers/Basket.tsx:25-27,54`.
- **Affected functionality and steps:** Render a synthetic basket subtotal 99.99.
- **Expected:** Display 104.99 including 5 delivery.
- **Actual:** Mocked component displayed 105.0; 100.01 displayed 100.0.
- **Evidence:** F15_3_evidence/audit-basket.log
- **Minimal correction:** Use currency precision consistent with backend totals.
- **Regression:** Component and E2E cases for 50, 99.99, 100, 100.01 and 150.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-005 — Image-less item crashes basket (HIGH)

- **Application/component:** Frontend catalog/basket; **files:** `src/app/screen/productsPage/Products.tsx:82,91; src/app/components/headers/Basket.tsx:51`.
- **Affected functionality and steps:** Render Basket with a synthetic item whose image is undefined, as catalog may pass for empty productImages.
- **Expected:** Usable basket with fallback image.
- **Actual:** Mocked component threw TypeError reading replace on undefined.
- **Evidence:** F15_3_evidence/audit-basket.log
- **Minimal correction:** Use a consistent optional-image representation and a fallback in Basket.
- **Regression:** Empty, undefined and valid image catalog-to-basket component/browser tests.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-006 — Customer Like/Unlike interface is missing (HIGH)

- **Application/component:** Frontend engagement; **files:** `src/app/service/ProductService.ts; src/app/screen/productsPage/Products.tsx; ChosenProduct.tsx`.
- **Affected functionality and steps:** Inspect client services and product cards.
- **Expected:** Requested Like/Unlike control, member state and synchronization.
- **Actual:** Backend endpoints exist and passed isolated API tests; no frontend calls or controls found.
- **Evidence:** ENGAGEMENT_REPORT.md; F15_4_evidence/api-results.json API-LIKES
- **Minimal correction:** Implement only the approved engagement interaction using backend-confirmed data and existing state architecture.
- **Regression:** Guest/authenticated like, unlike, repeated/pending clicks, error handling and sync.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-007 — Batched basket updates lose a product (HIGH)

- **Application/component:** Frontend basket state; **files:** `src/app/hooks/useBasket.ts:9-20`.
- **Affected functionality and steps:** Call onAdd twice with different synthetic items in one React batch.
- **Expected:** Both items remain in basket and storage.
- **Actual:** Existing passing test asserts only the second survives.
- **Evidence:** src/app/hooks/useBasket.test.ts:55-59; F15.3 BASKET-BATCH
- **Minimal correction:** Use functional updates and synchronize persistence with the actual resulting state.
- **Regression:** Batched add/remove, persistence and existing basket behavior.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-008 — Empty product response and client handling have a contract mismatch (MEDIUM)

- **Application/component:** Backend product list/frontend catalog; **files:** `CoffeeShop/src/model/Product.service.ts:98; src/app/service/ProductService.ts`.
- **Affected functionality and steps:** Query for a synthetic product name with no matches.
- **Expected:** A documented and consistently handled empty result.
- **Actual:** Backend returns 404; frontend service rejects. Current catalog catches the failure and clears state. The backend currently defines this 404 behavior; no change in contract is assumed.
- **Evidence:** F15_4_evidence/api-results.json API-EMPTY; F15.2 PRODUCT-02
- **Minimal correction:** Agree empty-result semantics and handle the existing 404 explicitly or coordinate a contract change.
- **Regression:** No matches, real server failure and search clearing on both sides.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-009 — Catalog request failure appears as an empty list (MEDIUM)

- **Application/component:** Frontend products; **files:** `src/app/screen/productsPage/Products.tsx:50-55,96`.
- **Affected functionality and steps:** Reject a synthetic catalog request.
- **Expected:** A distinguishable failure state.
- **Actual:** The component clears data and says products are unavailable, the same message as an empty result.
- **Evidence:** src/app/screen/productsPage/Products.test.tsx:103-109
- **Minimal correction:** Separate error from empty response while preserving search/filter semantics.
- **Regression:** Mock 404/no matches and non-404 failures; browser error state.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-010 — Product detail failure is blank (MEDIUM)

- **Application/component:** Frontend product detail; **files:** `src/app/screen/productsPage/ChosenProduct.tsx:34-48`.
- **Affected functionality and steps:** Reject a synthetic detail request.
- **Expected:** Visible error or not-found feedback.
- **Actual:** The component renders nothing; no alert was found in the F15.3 component check.
- **Evidence:** F15_3_evidence/audit-detail.log
- **Minimal correction:** Provide loading and missing/error feedback without allowing stale data.
- **Regression:** Missing product, network failure, valid route and out-of-order responses.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-011 — Malformed cached state throws during startup (MEDIUM)

- **Application/component:** Frontend basket/context; **files:** `src/app/hooks/useBasket.ts:5-7; src/app/context/ContextProvider.tsx:8-12`.
- **Affected functionality and steps:** Put malformed synthetic cardData, or memberData with a cookie, in test localStorage.
- **Expected:** Recover to a safe empty/guest state.
- **Actual:** Existing tests confirm JSON.parse throws during initialization.
- **Evidence:** src/app/hooks/useBasket.test.ts:48; src/app/context/ContextProvider.test.tsx:69
- **Minimal correction:** Parse and validate cached values with safe fallback; preserve unrelated keys.
- **Regression:** Malformed, missing and valid storage, cookie transitions, fresh initialization.
- **Current status:** OPEN; no correction was implemented in F15.5.

## BUG-012 — Product detail test fixture uses a different route ID (LOW)

- **Application/component:** Frontend test suite; **files:** `src/App.test.tsx:22,39,187-189`.
- **Affected functionality and steps:** Run CI=true yarn test --watchAll=false.
- **Expected:** The mock response ID matches the route and expected heading appears.
- **Actual:** Test requests /products/example but returns ID coffee-1; stale guard hides it and test fails. Matching-ID tests pass.
- **Evidence:** F15_5_evidence/frontend-test.log; src/app/screen/productsPage/ChosenProduct.test.tsx
- **Minimal correction:** Align route and synthetic fixture; preserve the stale-product guard.
- **Regression:** Rerun full suite and matching-ID/out-of-order detail cases.
- **Current status:** OPEN; no correction was implemented in F15.5.

## Risks and unverified items (not counted as confirmed defects)

Order and item writes do not show transaction/compensating rollback in source; live failure injection has not been performed. Cookie/token/CORS policy, upload validation, dependency vulnerabilities, actual DB indexes and historical engagement consistency require specialist/operational verification. Frontend list credentials may affect cross-origin personalized likes; not browser-tested. Product suite timed out once then passed individually; investigate test reliability.
