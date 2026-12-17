# Frontend confirmed findings

## FR-01 — Nested-detail test uses inconsistent fixture
- Evidence: `src/App.test.tsx:22,39,187-189`; full suite exits 1, captured in `F15_3_evidence/yarn-test.log`.
- Steps: run `CI=true yarn test --watchAll=false`; the test navigates to `/products/example` and receives a mock product with `_id` `coffee-1`.
- Expected: the mocked response corresponds to the requested route and the detail heading appears. Actual: `ChosenProduct.tsx:48` hides a different product and the assertion fails. Matching-ID detail tests pass, so this is a test fixture mismatch, not proof the live route is broken.
- Recommendation: align the test URL and fixture ID, retain the stale-response guard.

## FR-02 — Basket displays incorrect fractional totals
- Evidence: `src/app/components/headers/Basket.tsx:25-27,54`; `F15_3_evidence/audit-basket.log`.
- Steps: render a synthetic item priced 99.99, quantity 1; open basket. Expected 104.99 with delivery 5; actual 105.0. At 100.01 expected 100.01, actual 100.0.
- Recommendation: agree on currency precision with the backend and format subtotal/total consistently without rounding away cents.

## FR-03 — Missing image crashes basket rendering
- Evidence: `Products.tsx:82,91`, `Basket.tsx:51`; `F15_3_evidence/audit-basket.log`.
- Steps: render Basket with a synthetic item whose image is undefined, which the catalog can pass for a product with an empty image array. Expected a usable basket with a fallback; actual TypeError reading `replace` from undefined. The test injects the resulting basket item; no browser navigation was claimed.
- Recommendation: consistently represent and handle missing images and show the existing fallback before constructing an image URL.

## FR-04 — Batched basket updates lose data
- Evidence: `src/app/hooks/useBasket.ts:9-20`; passing test `src/app/hooks/useBasket.test.ts:55-59` asserts the observed defect.
- Steps: add two synthetic distinct items in the same React batch. Expected both; actual state and `cardData` contain only the second because handlers use the captured array.
- Recommendation: use functional state updates and synchronize persistence from the resulting current state.

## FR-05 — Malformed local cache prevents initialization
- Evidence: `useBasket.ts:5-7`, `ContextProvider.tsx:8-12`; existing tests `useBasket.test.ts:48` and `ContextProvider.test.tsx:69` pass because they assert the exception.
- Steps: set malformed synthetic cardData, or malformed memberData with a cookie, and initialize the hook/provider. Expected a recoverable empty state; actual JSON.parse throws.
- Recommendation: safely parse and validate stored values with a fallback; preserve unrelated storage.

## FR-06 — Failed product detail is blank
- Evidence: `ChosenProduct.tsx:34-48`; `F15_3_evidence/audit-detail.log`.
- Steps: reject a synthetic detail request in jsdom. Expected user-facing failure or missing-product feedback; actual component renders nothing and has no alert. The test expects an accessible alert; source also contains no other visible detail failure text.
- Recommendation: track loading/error/not-found state and render an appropriate message without showing a stale product.

## FR-07 — Like and Unlike customer functionality absent
- Evidence: `ProductService.ts`, `Products.tsx`, `ChosenProduct.tsx`, home cards; backend routes exist in `CoffeeShop/src/router.ts:27-28`.
- Steps: inspect customer product controls and service methods. Expected the requested Like/Unlike interactions and `isLiked` state; actual only counts are presented, no controls or client mutation methods are present. No click test could be executed.
- Recommendation: assess the missing feature against the approved design and backend contract before implementing it; do not fabricate counts.

## FR-08 — Catalog error is indistinguishable from empty data
- Evidence: `Products.tsx:53-55,96` and `Products.test.tsx:103-109`.
- Steps: reject a synthetic catalog request. Expected a distinguishable failure message; actual list is cleared and “Products are not available!” is shown. The passing existing test confirms this behavior. F15.2 also observed a backend 404 for a valid empty query.
- Recommendation: distinguish no matches from request failure while keeping existing search/filter semantics.
