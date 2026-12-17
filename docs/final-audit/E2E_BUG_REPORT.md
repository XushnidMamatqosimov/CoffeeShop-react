# Findings and minimal recommendations

Evidence levels are explicit: the current isolated API checks used synthetic records; F15.3 findings were mocked component/unit checks and remain carried forward. No finding below claims a customer browser reproduction.

## E2E-01 — Backend decimal arithmetic (HIGH)
- Application/page/component: backend order creation; customer basket/checkout affected. File: `CoffeeShop/src/model/Order.service.ts:23-33`. Test: API-ORDER.
- Steps: POST a synthetic order with quantity 2 at 25 and quantity 1 at 49.99. Expected subtotal 99.99, delivery 5 and total 104.99; actual returned orderTotal `104.99000000000001`. Evidence: F15_4_evidence/api-results.json.
- Recommendation: agree currency precision and use decimal-safe arithmetic/rounding at the established monetary boundary. No contract change was applied.

## E2E-02 — Repeated PROCESS awards points twice (HIGH)
- Backend order update; customer demo payment/points. File: `CoffeeShop/src/model/Order.service.ts:77-95`. Test: API-POINTS.
- Steps: transition a synthetic PAUSE order to PROCESS twice. Expected a single point; actual second request changed points from 1 to 2. Evidence: F15_4_evidence/api-results.json.
- Recommendation: enforce permitted previous status and make transition/point award atomic and idempotent.

## E2E-03 — Basket decimal display (HIGH; F15.3 evidence)
- Frontend Basket; `src/app/components/headers/Basket.tsx:25-27,54`; F15.3 BASKET-DEC-1/2.
- Steps: show an item subtotal 99.99. Expected backend-aligned 104.99 including delivery; mocked component displayed 105.0. At 100.01 it displayed 100.0. Evidence: F15_3_evidence/audit-basket.log.
- Recommendation: use consistent currency precision for basket and backend totals.

## E2E-04 — Image-less catalog item crashes basket (HIGH; F15.3 evidence)
- Frontend Products/Basket; `src/app/screen/productsPage/Products.tsx:82,91` and `src/app/components/headers/Basket.tsx:51`; F15.3 BASKET-IMAGE.
- Steps: pass a synthetic catalog-derived basket item with undefined image to Basket. Expected a usable fallback; jsdom component threw TypeError reading `replace`. Evidence: F15_3_evidence/audit-basket.log. This is not a browser reproduction.
- Recommendation: handle missing image consistently in basket payload and rendering.

## E2E-05 — Like/Unlike customer controls absent (HIGH; source inspection)
- Frontend home, catalog and detail components and `src/app/service/ProductService.ts`; test LIKE-UI.
- Steps: inspect customer controls and service methods. Expected requested Like/Unlike functionality and state; actual counts render but no corresponding controls or calls were found, so interaction checks are blocked. Backend endpoints passed isolated API tests.
- Recommendation: assess and implement only the approved existing engagement interaction and synchronization; do not invent counts.

## E2E-06 — Batched basket additions lose one item (HIGH; F15.3 evidence)
- Frontend `src/app/hooks/useBasket.ts:9-20`; F15.3 BASKET-BATCH.
- Steps: add two synthetic products within one React batch. Expected both; actual only the second remains. Existing test `useBasket.test.ts:55-59` asserts the observed behavior.
- Recommendation: derive updates from latest state and synchronize local storage with the resulting state.

## E2E-07 — Empty product result contract (MEDIUM)
- Backend `/product/all`, `CoffeeShop/src/model/Product.service.ts:98`; frontend catalog `src/app/screen/productsPage/Products.tsx:53-55,96`; API-EMPTY.
- Steps: search for a nonexistent synthetic product. Audit expected a successful empty result; backend returned 404. Current frontend maps any failure to an empty-list message, making no matches indistinguishable from server failure. Evidence: F15_4_evidence/api-results.json and F15.3 Products.test.tsx.
- Recommendation: agree on empty-result handling between frontend and the existing API, and distinguish genuine request errors.

## E2E-08 — Detail failure has no visible feedback (MEDIUM; F15.3 evidence)
- Frontend detail `src/app/screen/productsPage/ChosenProduct.tsx:34-48`; F15.3 DETAIL-ERROR.
- Steps: reject a synthetic detail request. Expected a visible missing/error state; mocked component rendered an empty area. Evidence: F15_3_evidence/audit-detail.log.
- Recommendation: provide loading/not-found/error feedback while retaining stale-product protection.

## E2E-09 — Invalid cached JSON can prevent initialization (MEDIUM; F15.3 evidence)
- Frontend `src/app/hooks/useBasket.ts:5-7`, `src/app/context/ContextProvider.tsx:8-12`; F15.3 CACHE-JSON.
- Steps: provide malformed synthetic cardData, or malformed memberData with a cookie. Expected recoverable guest/empty data; existing tests confirm JSON.parse throws.
- Recommendation: validate and safely parse stored values, falling back without removing unrelated storage.

## E2E-10 — Existing route test fixture mismatch (LOW)
- Frontend test `src/App.test.tsx:22,39,187-189`; MOCK-UI.
- Steps: run the recorded mocked frontend command. Expected detail heading; actual test uses `/products/example` with a mocked `_id` of `coffee-1`, so the ID guard hides it. Evidence: F15_4_evidence/frontend-tests.log. Matching-ID tests passed; this does not prove a live route defect.
- Recommendation: align the test route and fixture ID, preserving the stale-response guard.

No critical-severity defect was confirmed in the available test scopes. Browser-only issues, cross-origin cookie personalization and visual/accessibility defects remain unverified, not passed.
