# Basket

`useBasket.ts` keeps shared App-level state and `cardData`; mocked tests cover add, remove, delete, clear, storage restore, checkout success, failure preservation and guest rejection. These tests do not establish live checkout.

Temporary component test results: 50 → 55, 100 → 100, and 150 → 150 passed. 99.99 → displayed 105.0, expected 104.99; 100.01 → displayed 100.0, expected 100.01. `Basket.tsx:25-27,54` uses `.toFixed(1)` for subtotal and total. This matches the independently tested F15.2 backend delivery rule but not the amount displayed for decimal values.

The catalog can pass `productImages?.[0]` as undefined (`Products.tsx:82,91`); temporary test injected that resulting synthetic basket item and `Basket.tsx:51` threw `Cannot read properties of undefined (reading 'replace')`. This was a component test of the resulting item, not an end-to-end navigation run. Existing `useBasket.test.ts:55` shows two adds batched before rerender preserve only the last; malformed cardData throws on initialization. See bug report and F15_3_evidence.
