# CoffeeShop final audit

## Assessment

Local development: **READY WITH LIMITATIONS**. Portfolio demonstration: **NOT READY** for the complete customer journey. Public production: **NOT READY**. The first is based on successful builds and previously isolated startup; the latter two reflect actual defects and missing browser/operational evidence, not a deployment test.

1 critical, 6 high, 4 medium and 1 low; 12 unique open confirmed findings. BUG-001 (client-controlled item price) is based on current source plus F15.4 synthetic API evidence; no real transaction was involved. See CONSOLIDATED_BUG_REPORT.md for reproduction, scope and regression guidance.

# Evidence-based implementation completeness

The matrix has 31 requested requirements: 15 IMPLEMENTED, 10 PARTIALLY IMPLEMENTED, 3 NOT IMPLEMENTED and 3 UNVERIFIED. Apply the user-specified score 1, 0.5, 0 to only the 28 requirements whose implementation could be classified: (15 + 0.5 × 10 + 0 × 3) / 28 = 20 / 28 = **71.43%**. UNVERIFIED (3) are excluded, not counted as implemented. The classifications concern observed implementation presence and scope, not verified correctness, safety, complete feature coverage or production readiness; implementation presence may coexist with a failed test.

Testing classifications across the 31 matrix rows: {'PASS': 6, 'BLOCKED': 16, 'FAIL': 6, 'NOT TESTED': 3}. A PASS is scoped by its evidence note and never upgrades source inspection into a browser pass. 3 requirements are explicitly NOT TESTED; 16 are BLOCKED. Consult REQUIREMENTS_TRACEABILITY_MATRIX.md for each row, evidence, scope and remaining work.

The primary test-rate denominator is the two fresh standard suite runs only: backend 59 recorded (57 pass, 0 fail, 2 skipped), frontend 109 recorded (107 pass, 2 fail, 0 skipped). Thus 168 cases were recorded, 166 executed, 164 passed and 2 failed; pass rate = 164 / (164 + 2) × 100 = 98.80%. Test-case execution coverage = 166 / 168 = 98.81% of cases discovered by these suites; it is not feature or E2E coverage. The targeted 6/6 product retry is reported separately and is not added again to the primary counts.

F15.4's separate grouped audit has 58 areas: 12 PASS, 5 FAIL, 40 BLOCKED and 1 SKIPPED. Seventeen of 58 were assessed PASS/FAIL (29.31% of grouped areas); the groups mix isolated API, a mocked suite and one source inspection, so this is not a browser test pass rate. Its 15 isolated API groups were 12 pass / 3 fail. Repeated F15.2/F15.3/F15.4 tests, previous exploratory tests, and the retry are not combined with the fresh standard-suite counts, preventing double counting. No screenshot was available; browser E2E, responsive and accessibility checks remain blocked.


## Architecture and parity

Backend uses `server.ts` → Express `app.ts` → customer/admin routers → controllers → service classes → Mongoose schemas under `src/schema`; shared types/enums/config are under `src/libs` and utilities under `src/libs/utils`. There is no top-level `src/utils` directory. Admin is EJS SSR with `src/views` and `src/public`, authenticated with Express sessions. Frontend has `src/index.tsx` provider hierarchy (Redux → context → Material Theme → Joy CssVars → CssBaseline → BrowserRouter); `src/app/App.tsx` routes pages, store registers homePage/productsPage/ordersPage, context owns authMember/orderBuilder, `useBasket` owns App-level basket, and Axios service classes wrap API calls. Existing technical names `MaterailTheme`, `userPape`, `memeber.controller.ts`, `Viwe.model.ts` and collection `oderItems` were preserved.

Separation exists, with known risks: order service trusts client prices and has unrounded totals; `Order.create` and item inserts are separate writes without an evident transaction/rollback, so partial-persistence behavior is a source-based risk not verified through failure injection. Product views/likes use per-member compound unique indexes and transactions gated by readiness; deployment setup and historical counters are unverified. Product list omits Axios `withCredentials`, a cross-origin personalization risk not browser-tested. Redux state/actions/selectors and context flows have mocked tests, not live-browser verification. `redux-logger` is registered without an obvious production guard; assess logging and sensitive state handling. Error, loading and stale-response behavior is inconsistent across pages. No broad rewrite is recommended in this audit.

Backend reference available at `/Users/xushnid/Desktop/MIT/Burak`. Direct comparison found `src/app.ts` and `src/schema/OrderItem.model.ts` byte-identical. Both server entry points connect Mongoose before listening; default port differs (reference 5003, requested CoffeeShop 5001). Both use customer/admin routers, controllers, services, Mongoose schemas, EJS admin and `oderItems` aggregation. Order service differs in ObjectId type imports/annotations while preserving subtotal and delivery flow in the reviewed lines. Admin router remains structurally the same with restaurant → coffee shop naming; customer router adapts `/member/restaurant` to `/member/coffeeshop`, adds optional list authentication and explicitly requested product Like/Unlike routes. These are observed differences; the router path is an API compatibility change relative to the reference and current frontend uses the new path.

The current frontend uses React Router v5, Redux Toolkit slices/selectors, Context API, service classes and App-level basket; an original Burak-react reference was not found in a Desktop search to depth four, so direct frontend parity is BLOCKED. No claim can be made about unrequested frontend deviations. Backend reference was read only; no reference source was modified. Branding and type compatibility adjustments are distinguished from the explicitly requested Likes/Views additions. Other backend differences were not exhaustively attributed to a user request; no unrequested architectural deviation is confirmed by this limited comparison.

## Backend components and evidence

| Component | Status and test scope | Limitations |
| --- | --- | --- |
| Server/Express/routers | Implemented; F15.4 isolated startup and HTTP passed | Actual developer DB, production hosting and browser not checked. |
| Member/auth controller/services | Implemented; isolated signup/login/logout/detail/profile and mocks passed | Browser cookie/persistence, revocation and security specialist review outstanding. |
| Product controller/service | Implemented; isolated admin creation, list/detail and status checks | Empty 404 contract; customer browser and some filters/sorts unverified. |
| Like/View services/schemas | Implemented; isolated unique indexes/views/likes and concurrency tested | Frontend Like UI missing; deployment indexes, flag, replica set and historical counters unverified. |
| Order controller/service | Implemented; isolated basic status lifecycle passed | BUG-001–003 and source-only atomicity risk; real payment explicitly not implemented. |
| Upload/static/EJS | Implemented; synthetic PNG and static HTTP passed | Upload policy, production storage, browser/admin UX unverified. |
| Errors | Mixed; TypeScript/build passed | Catalog error/no-data conflation and blank detail; no broad runtime validation. |

Database: Member, Product, Order, OrderItem, View and Like definitions were inspected in F15.2. `OrderItem.model.ts` explicitly names `oderItems`, matching order aggregation. Engagement indexes are declared unique with auto-index disabled. No production index/counter inspection or migration was performed.

| Model | Inspected fields, defaults and references | Evidence and limitation |
| --- | --- | --- |
| Member | nickname, phone, password required; USER/ACTIVE and zero points defaults; unique sparse nick/phone indexes; timestamps | F15.2 schema inspection and F15.4 isolated auth; production indexes/points unverified. |
| Product | status PAUSE; collection/name/price/count required; numeric volume, zero integer likes/views, timestamps; unique name/size/volume | F15.4 synthetic products; price integrity defect is in order creation. |
| Order | total/delivery numeric, PAUSE default, Member ObjectId ref, timestamps | Normal isolated lifecycle passed; points and decimal failures remain. |
| OrderItem | price/quantity numeric; Order and Product refs; timestamps; explicit `oderItems` collection | F15.4 aggregation passed; failure atomicity is untested. |
| View (`Viwe.model.ts`) | member/group/reference fields; timestamps; compound unique member/group/ref index; auto-index and auto-create disabled | Synthetic unique-view/transaction checks passed; actual indexes and historical counters unverified. |
| Like | member/group/reference fields; timestamps; compound unique member/group/ref index; auto-index and auto-create disabled | Synthetic Like/Unlike transaction checks passed; customer UI missing. |


## API contract

| Method / endpoint | Controller → service | Parameters / body | Success response | Frontend service | Test scope |
| --- | --- | --- | --- | --- | --- |
| GET /member/coffeeshop | getCoffeeShop → getCoffeeShop | none | 200 member | MemberService.getCoffeeShop | F15.2 isolated API |
| POST /member/signup | signup → signup | memberNick, memberPhone, memberPassword; optional profile | 201 {member, accessToken}, cookie | MemberService.signup | F15.4 isolated API + mocks |
| POST /member/login | login → login | memberNick, memberPassword | 200 {member, accessToken}, cookie | MemberService.login | F15.4 isolated API + mocks |
| POST /member/logout | logout | auth cookie | 200 {logout} | MemberService.logout | F15.4 isolated API + mocks |
| GET /member/detail | getMemberDetails → getMemberDetails | auth cookie | 200 member | no matching service | F15.4 isolated API |
| POST /member/update | updateMember → updateMember | auth cookie; multipart profile/memberImage | 200 member | MemberService.updateMember | F15.4 isolated API + mocks |
| GET /member/top-users | getTopUsers → GetTopUsers | none | 200 member array | MemberService.getTopUsers | F15.4 isolated empty API; ordering limited |
| GET /product/all | getProducts → getProducts | page, limit, order, collection?, search?, optional auth | 200 {products}; empty 404 | ProductService.getProducts | F15.4 API, empty mismatch FAIL |
| GET /product/:productId | getProduct → getProduct | productId, optional auth | 200 {result} | ProductService.getProduct | F15.4 isolated API |
| POST /product/:productId/like | likeProduct → likeProduct | ID and auth cookie | 200 {result:{productId,productLikes,isLiked}} | absent | F15.4 isolated API; client missing |
| DELETE /product/:productId/like | unlikeProduct → unlikeProduct | ID and auth cookie | 200 same result | absent | F15.4 isolated API; client missing |
| POST /order/create | createOrder → createOrder | auth; array itemQuantity/itemPrice/productId | 201 {order} | OrderService.createOrder | F15.4 API; monetary FAIL |
| GET /order/getAll | getMyOrders → getMyOrders | auth; page, limit, orderStatus | 200 {ordersList} | OrderService.getMyOrders | F15.4 isolated API |
| POST /order/update | updateOrder → updateOrder | auth; orderId, orderStatus | 200 {updatedOrder} | OrderService.updateOrder | F15.4 API; duplicate points FAIL |

Admin routes use server-rendered EJS and session authentication; the React service column is not applicable.

| Method / endpoint | Controller → service | Parameters / body | Successful response | Frontend service | Test scope |
| --- | --- | --- | --- | --- | --- |
| GET /admin | goHome | none | 200 EJS home | none | F15.4 isolated HTTP |
| GET /admin/login | goLogin | none | 200 EJS login | none | F15.4 isolated HTTP |
| POST /admin/login | processLogin → processLogin | memberNick, memberPassword | 302 redirect and session | none | F15.4 synthetic HTTP |
| GET /admin/signup | goSignUp | none | 200 EJS signup | none | F15.4 isolated HTTP |
| POST /admin/signup | processSignup → processSignup | multipart profile, memberImage | 302 redirect and session | none | F15.4 synthetic HTTP |
| GET /admin/logout | goLogout | admin session | 302 redirect | none | F15.4 synthetic HTTP |
| GET /admin/check-me | checkAuthSession | session | 200 plain text | none | F15.4 synthetic HTTP |
| GET /admin/product/all | getAllProducts → getAllProducts | authorized session | 200 EJS product list | none | F15.4 synthetic HTTP |
| POST /admin/product/create | createNewProduct → createNewProduct | session; multipart product fields, productImages | 200 HTML script | none | F15.4 synthetic HTTP; errors can also return scripts |
| POST /admin/product/:id | updateProduct → updateProduct | session; ID and product fields | 200 {data} | none | F15.4 synthetic HTTP |
| GET /admin/user/all | getUsers → getUsers | authorized session | 200 EJS user list | none | F15.4 synthetic HTTP |
| POST /admin/user/edit | updateUser → updateUser | session; _id, memberStatus | 200 {user} | none | F15.4 synthetic HTTP |

See also the [backend API contract report](../../../CoffeeShop/docs/final-audit/API_CONTRACT_REPORT.md). Product list cross-origin cookies and current deployment CORS are not browser-verified.

## Frontend and experience

| Component | Implementation and available test scope | Limitation |
| --- | --- | --- |
| Entry, Material UI, Joy, Redux and Context | Provider hierarchy and typed slices inspected; theme/store/context mocked tests passed | Actual browser startup and production state not verified. |
| Authentication and navbars | Login/signup/logout and conditional nav mocked tests; F15.4 isolated auth API | Browser cookie persistence and security review outstanding. |
| Basket and footer | App-level basket, storage, nav links and branding present; mocked tests | BUG-004/005/007/011; visual/footer links in browser unverified. |
| Home and products | Home sections and service/Redux tests; search/filter/sort/pagination mocks and isolated API | Browser journey blocked; full-run category test timed out then passed alone; Like controls missing. |
| Chosen product | ID-dependent requests, stale-response cleanup and gallery component tests | Blank failure state and mismatched fixture test; browser gallery blocked. |
| Orders | PAUSE/PROCESS/FINISH/DELETE actions, confirmations, locks and mocked tests | Monetary/point defects; real browser lifecycle blocked. |
| Member page and Settings | Context profile, preview and multipart update mocked tests; isolated upload | Browser profile/refresh synchronization blocked. |
| Help | Terms/FAQ/contact mock tests | Contact delivery disabled; browser accessibility blocked. |

Full customer/admin browser journeys, console/network inspection, UI/UX, accessibility and all requested responsive widths remain BLOCKED; no screenshot exists. Generic demo payment exists; Payco/KakaoPay, Korean support and contact delivery were not found; English/Uzbek strings are partial. See REQUIREMENTS_TRACEABILITY_MATRIX.md and F15.4 reports.

## Builds, tests and configuration

Fresh backend checks used a copy of the actual backend source and existing installed `node_modules` in `/private/tmp`, excluding developer `.env`, uploads and old dist. `npm run typecheck`: exit 0; `npm run build`: exit 0, “Production views and static assets copied to dist.” Generated `dist/server.js`, EJS and public CSS exist; `start:prod` points to `dist/server.js`. No TypeScript/build errors or warnings were emitted. The original backend source and output were not changed.

Fresh `env -u B18_ISOLATED_TEST -u MONGO_URL npm test`: exit 0, 59 tests: 57 pass, 0 fail, 2 skipped. The two engagement suites are opt-in and can drop hard-coded isolated databases; they were not run against an unverified server. Admin/security suites use mocked model operations. F15.2 separately ran isolated engagement tests; original recovery test timed out twice at 60 seconds and passed after raising only its temporary-copy timeout. Mongoose update deprecation warnings were observed in earlier live isolated runs, not these builds.

Fresh frontend `yarn tsc --noEmit`: exit 0, no TypeScript errors. `yarn build`: exit 0, “Compiled successfully”, no ESLint warnings; JS 294.79 kB gzip, CSS 10.09 kB, chunk 1.79 kB. Yarn warned that an ancestor package has no license, and preferred cache/global folders were not writable; it selected a temporary cache. F15.1 showed three Hook warnings; F15.1A and this build show zero. F15.3 also had zero Hook warnings.

Fresh `CI=true yarn test --watchAll=false`: exit 1; 15 suites (13 pass, 2 fail), 109 tests (107 pass, 2 fail, 0 skipped). `App.test.tsx` detail test has the known mismatched route/fixture ID. `Products.test.tsx` category/sorting test exceeded 5000 ms in the full run; `CI=true yarn test --watchAll=false --runInBand src/app/screen/productsPage/Products.test.tsx` then exited 0 with all 6 tests passing, so the timeout is an observed test reliability issue rather than proof of a product regression. The initial full-run failure remains counted. Negative mocked requests emitted console.error messages; no browser console was checked.

Node v26.8.1, npm 11.19.0, Yarn 1.22.22. Installed frontend React/React DOM 19.3.1, Redux Toolkit 2.9.0, React Redux 9.2.0, React Router DOM 5.3.4, TypeScript 4.9.5, react-scripts 5.0.1 and Axios 0.34.0. Backend Express 5.3.0, Mongoose 9.13.3, TypeScript 7.0.2 and ts-node uses the TypeScript 6.0.3 alias. `yarn.lock` and backend `package-lock.json` exist; no packages were installed or upgraded. Version compatibility is limited to observed builds/tests; no vulnerability audit or production platform support certification was performed.

Backend reads PORT, MONGO_URL, SESSION_SECRET, SECRET_TOKEN; frontend reads PORT and REACT_APP_API_URL. Only key presence was inspected, not secret values. F15.4 started an isolated backend at 5001 and frontend at 5002; neither port was listening at the F15.5 check. Server waits for Mongoose before listening. EJS/public assets are copied into dist; uploads are served from runtime `./uploads`, so writable persistent storage/working directory require a deployment plan. Like/View models disable auto-index/auto-create; authenticated engagement requires explicit readiness configuration, unique indexes and transaction-capable MongoDB. Existing deployment settings, data integrity and index state were not inspected.

Customer authentication signs a JWT with SECRET_TOKEN, sets accessToken cookie with 24-hour maxAge and `httpOnly: false`, and frontend uses cookie plus memberData context/localStorage. Secure/SameSite are not explicitly configured in those cookie calls. Logout clears the cookie; no revocation mechanism is shown in the inspected code. Admin uses an Express session backed by MongoDB with a 12-hour cookie. CORS reflects origin with credentials in source. These are actual configuration observations, not a claim that an exploit was executed; specialist security review, CSRF/CORS/cookie policy, secrets and HTTPS deployment remain prerequisites.

## Next steps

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

# Production readiness

| Target | Classification | Evidence and conditions |
| --- | --- | --- |
| Local development | READY WITH LIMITATIONS | Builds and isolated startup succeeded; 2 fresh frontend tests failed in the full run, two backend integration tests skipped, and actual developer MongoDB readiness is unverified. |
| Portfolio demonstration | NOT READY | A controlled API/demo environment can be prepared, but basket image crash, wrong monetary display, missing Like UI and blocked browser flows make a reliable end-to-end demonstration unverified. A strictly scoped API demonstration could be possible with known limitations. |
| Public production | NOT READY | Order prices are client-controlled, points can duplicate, amounts have precision problems, frontend defects remain, actual database/index/security/operations and browser accessibility remain unverified. |

Category assessment: architecture is recognizable with partial backend reference parity; backend functionality is partial due order defects; database production consistency unverified; API integration partially tested via isolated HTTP; frontend full browser integration blocked; authentication basic API/mocks pass but security/persistence require specialist/browser review; product admin HTTP passed; Likes/Views backend isolated tests pass but client UI missing and production indexes unverified; basket/order are not reliable; EJS admin HTTP passed but visual/admin journey blocked; UI/UX/responsive/accessibility insufficient evidence; builds pass but automated suite is not clean; configuration and deployment prerequisites incomplete; documentation has audit evidence but README remains generic.

Before public deployment: repair release blockers, conduct a qualified security/privacy review (cookie flags, token lifecycle, CORS/CSRF, uploads and secrets), review dependency/platform support and vulnerabilities, provision and verify correct DB replica-set/index/readiness setup, reconcile historical counters with authorized procedures, failure-test transactional consistency, define HTTPS/session, storage, backup/restore, monitoring, alerts, incident/rollback and deployment ownership, and complete browser E2E, responsive and accessibility verification. No migration or deployment was executed.
