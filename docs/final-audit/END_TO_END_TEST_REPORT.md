# F15.4 test matrix

Each row is a grouped check; a passing API row does not represent a passed customer or admin browser journey. Totals: 58 entries, 12 PASS, 5 FAIL, 40 BLOCKED, 1 SKIPPED.

| ID | Status | Scope | Evidence type | Evidence |
| --- | --- | --- | --- | --- |
| HTTP-01 | PASS | Frontend dev server and generated JavaScript respond | Isolated HTTP/API and MongoDB | HTML and dev JavaScript returned HTTP 200; browser rendering not checked |
| HTTP-02 | PASS | Backend EJS, CSS and cross-origin response headers | Isolated HTTP/API and MongoDB | Admin EJS pages and CSS 200; CORS allows configured frontend origin with credentials |
| API-AUTH | PASS | Synthetic registration, login, detail and logout | Isolated HTTP/API and MongoDB | Assertions passed |
| API-PROFILE | PASS | Synthetic profile update and uploaded static image | Isolated HTTP/API and MongoDB | Assertions passed |
| API-ADMIN | PASS | Synthetic admin signup, login, dashboard and lists | Isolated HTTP/API and MongoDB | Assertions passed |
| API-CREATE | PASS | Admin HTTP product create and MongoDB persistence | Isolated HTTP/API and MongoDB | Assertions passed |
| API-DISCOVERY | PASS | API search, filtering, sorting, pagination and detail | Isolated HTTP/API and MongoDB | Assertions passed |
| API-EMPTY | FAIL | Empty product search returns a successful empty list | Isolated HTTP/API and MongoDB | expected HTTP 200 with an empty list; got 404  404 !== 200  |
| API-VIEWS | PASS | Authenticated unique view behavior and persistence | Isolated HTTP/API and MongoDB | Assertions passed |
| API-LIKES | PASS | Like, repeat, unlike and persistence for two members | Isolated HTTP/API and MongoDB | Assertions passed |
| API-ORDER | FAIL | Create order, retrieve, demo PROCESS, FINISH and points | Isolated HTTP/API and MongoDB | Expected values to be strictly equal: + actual - expected  + 104.99000000000001 - 104.99         ^  |
| API-CANCEL | PASS | Separate order transitions from PAUSE to DELETE | Isolated HTTP/API and MongoDB | Assertions passed |
| API-POINTS | FAIL | Repeated PROCESS does not grant duplicate member points | Isolated HTTP/API and MongoDB | repeat PROCESS changed points from 1 to 2  2 !== 1  |
| API-ADMIN-UPDATE | PASS | Pause product, update member status, and admin logout | Isolated HTTP/API and MongoDB | Assertions passed |
| API-ORDER-FOLLOWUP | PASS | Integer-valued PAUSE to PROCESS to FINISH order and points | Isolated HTTP/API and MongoDB | Created synthetic order total 85, verified quantities, 5 delivery, PAUSE/PROCESS/FINISH lists and a single point award |
| MOCK-UI | FAIL | Relevant mocked frontend suites | Jest/jsdom, mocked API | 62 cases: 61 passed, 1 failed; mismatched ID fixture in src/App.test.tsx. |
| LIKE-UI | FAIL | Customer Like/Unlike implementation | Source inspection | No customer Like/Unlike control or frontend service method found; browser interaction unavailable. |
| BROWSER-GUEST | BLOCKED | Guest home, discovery, basket, help | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-AUTH | BLOCKED | Registration, login, logout and refresh | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-DISCOVERY | BLOCKED | Product navigation, search, sorting and browser history | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-ENGAGEMENT | BLOCKED | Like, Unlike and views across customer components | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-BASKET | BLOCKED | Basket add/remove/refresh and persistence | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-CHECKOUT | BLOCKED | Order creation and basket clearing | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-PAYMENT | BLOCKED | Demo payment confirmation and PROCESS tab | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-COMPLETE | BLOCKED | PROCESS to FINISH UI and finished order display | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-CANCEL | BLOCKED | Decline and confirm order cancellation in UI | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-PROFILE | BLOCKED | Profile settings, preview and navbar synchronization | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-ADMIN | BLOCKED | Administrator login, product/user management and logout in browser | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| BROWSER-CROSS | BLOCKED | Admin product create/pause reflected in customer browser | Browser E2E | No browser available. Isolated API and mocked tests are separately reported. |
| VIEW-320 | BLOCKED | Customer responsive layout at 320px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| VIEW-375 | BLOCKED | Customer responsive layout at 375px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| VIEW-390 | BLOCKED | Customer responsive layout at 390px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| VIEW-600 | BLOCKED | Customer responsive layout at 600px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| VIEW-768 | BLOCKED | Customer responsive layout at 768px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| VIEW-900 | BLOCKED | Customer responsive layout at 900px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| VIEW-1024 | BLOCKED | Customer responsive layout at 1024px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| VIEW-1200 | BLOCKED | Customer responsive layout at 1200px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| VIEW-1440 | BLOCKED | Customer responsive layout at 1440px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| VIEW-1920 | BLOCKED | Customer responsive layout at 1920px | Browser visual | No browser available; media-query source inspection is not a visual check. |
| ADMIN-VIEW-MOBILE | BLOCKED | Admin responsive layout at mobile | Browser visual | No browser available. |
| ADMIN-VIEW-TABLET | BLOCKED | Admin responsive layout at tablet | Browser visual | No browser available. |
| ADMIN-VIEW-DESKTOP | BLOCKED | Admin responsive layout at desktop | Browser visual | No browser available. |
| SCREEN-01 | BLOCKED | Home screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-02 | BLOCKED | Products screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-03 | BLOCKED | Product detail screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-04 | BLOCKED | Basket screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-05 | BLOCKED | Login modal screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-06 | BLOCKED | Signup modal screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-07 | BLOCKED | Orders screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-08 | BLOCKED | Member screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-09 | BLOCKED | Help screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-10 | BLOCKED | Admin dashboard screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-11 | BLOCKED | Admin products screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| SCREEN-12 | BLOCKED | Admin members screenshots at 375, 768 and 1440px | Browser screenshot | No browser available; no screenshots were created. |
| A11Y | BLOCKED | Keyboard, focus, contrast and assistive behavior | Browser runtime | No browser available; no runtime measurements claimed. |
| CONSOLE | BLOCKED | Browser console, React warnings, network failures and repeated requests | Browser runtime | No browser available; no runtime measurements claimed. |
| PERF | BLOCKED | Page rendering timing, image loading and layout shift | Browser runtime | No browser available; no runtime measurements claimed. |
| REAL-DATA | SKIPPED | Tests against developer accounts and existing database | Live data | Intentionally avoided to preserve existing records. |

Current isolated HTTP/API harness: 15 grouped checks; 12 passed and 3 failed. `API-EMPTY` got HTTP 404 for an unmatched product query where the audit expected a successful empty array; `API-ORDER` received orderTotal `104.99000000000001` for 2×25 + 49.99 + 5 delivery instead of exactly 104.99; `API-POINTS` observed a second PROCESS request increment points from 1 to 2. The order assertion stopped that first check before lifecycle completion; a separate `API-ORDER-FOLLOWUP` passed PAUSE → PROCESS → FINISH with an integer-valued order and verified the single point award. See F15_4_evidence/api-results.json and order-results.json.

Current frontend test command `CI=true yarn test --watchAll=false --runInBand src/App.test.tsx src/app/screen/productsPage/Products.test.tsx src/app/screen/productsPage/ChosenProduct.test.tsx src/app/screen/ordersPage/index.test.tsx src/app/components/headers/Basket.test.tsx src/app/screen/userPape/index.test.tsx`: exit 1; 6 suites, 5 passed / 1 failed; 62 tests, 61 passed / 1 failed / 0 skipped. The failing test uses `/products/example` with a mock product ID `coffee-1` and the detail component correctly refuses the mismatch. Mocked negative-request tests produced expected console.error output. This is jsdom coverage, not a browser journey.

On inspection, ports 5001 and 5002 had no listeners. A new audit-only MongoDB replica set was started on loopback port 27246 with a fresh data directory under `/private/tmp/coffeeshop-f154-3NxALb`; the backend ran from a temporary copy without the developer `.env` or uploads and used synthetic configuration, audit-only database and uploads on port 5001. The actual frontend was started with `yarn start` on port 5002, configured to call port 5001. The isolated backend reported successful MongoDB connection and startup; frontend development compilation and typechecking reported success. Frontend HTML and JS returned 200. Backend EJS pages, CSS and configured cross-origin headers were checked via HTTP. Static logo/favicon/default avatar/hero image and admin logo/CSS/JS returned 200 with expected content types.

All changes to database data and uploaded files were confined to this temporary environment using synthetic accounts and products. Existing project data, records, source files, CSS and configuration were not changed. The backend copy and both local application processes were stopped after testing. These HTTP/API checks do not execute React in a browser or prove browser-to-backend integration. Browser discovery returned no available browser; consequently all visual, responsive, accessibility runtime and screenshot checks are BLOCKED. No screenshots were generated or screenshot directory created.
