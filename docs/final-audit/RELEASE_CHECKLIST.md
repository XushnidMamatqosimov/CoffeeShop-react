# Final release checklist

`[x]` means passed only at the stated scope; `[ ]` means outstanding or blocked.

- [x] Backend TypeScript and production build passed in a temporary copy; dist entry and EJS/public assets present.
- [x] Frontend TypeScript and production build passed; zero ESLint/Hook warnings.
- [ ] Existing automated tests all green: frontend full run has 2 failures; backend has 2 skipped integration suites.
- [ ] MongoDB production configuration, replica set, backups, recovery, monitoring and least-privilege access verified.
- [ ] Required Like/View indexes, readiness flag and historical counters verified by authorized owner.
- [ ] API empty-result/error behavior and personalized list credentials agreed and tested.
- [ ] Authentication, token/cookie/CORS/CSRF and profile security assessed with real browser and specialist review.
- [ ] Product admin-to-customer browser workflow, images and status visibility verified.
- [ ] Customer Like/Unlike controls implemented and synchronized; views verified in actual UI.
- [ ] Basket missing-image, precision, batched-update and storage handling corrected and regression tested.
- [ ] Server-side order pricing, decimal precision, order/item failure recovery and valid lifecycle transitions verified.
- [ ] Member-point idempotency and persistence verified under retries and concurrency.
- [ ] Admin EJS and profile-management workflows verified in browser with synthetic accounts.
- [ ] Responsive desktop/tablet/mobile, keyboard, contrast and accessibility checks completed with evidence.
- [ ] English/Korean/Uzbek requirements and missing Payco/KakaoPay demo scope explicitly resolved.
- [ ] Generic demo payment and cancellation completed end-to-end; no real payment.
- [ ] Deployment configuration, HTTPS, secrets, persistent uploads, build serving, monitoring and rollback documented and reviewed.
- [ ] README/project runbooks updated and outstanding defects formally dispositioned.
