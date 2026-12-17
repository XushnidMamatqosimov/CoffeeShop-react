# Redux and hooks

`src/app/store.ts:8-16` registers `homePage`, `productsPage`, `ordersPage`. Their slices initialize popularDishes/newDishes/topUsers; coffeeShop/chosenProduct/products; pausedOrders/processOrders/finishedOrders respectively. Existing `src/app/store.test.tsx` passes for initial state, action payloads, selector independence, immutable updates and typed hooks with synthetic data. This is a unit/component result, not live integration.

Products effect uses `[dispatch, productSearch]`, functional search updates, no direct mutation and a cleanup flag (`Products.tsx:50-65`); detail uses `[dispatch, productId]` and a separate shop effect (`ChosenProduct.tsx:34-48`). Existing stale-response and request-count tests passed. `React.StrictMode` doubles mount effects in development, demonstrated by home-page tests; this does not establish production duplicates. Full build has no Hook warnings.

No client Like/Unlike actions or UI exist; engagement fields are carried in product responses but no like-action synchronization can be verified. Catalog failures clear products and present the same text as an empty result (`Products.tsx:53-55,96`), so errors are not distinguished from no matches.
