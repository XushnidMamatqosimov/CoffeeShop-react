# F15.4 results

**Not ready for F15.5 production-readiness signoff.** Isolated API tests revealed decimal precision, duplicate point awards and the empty-result contract discrepancy; customer browser journeys and visual verification could not run. An audit review may proceed with these limitations, but it cannot certify production readiness.

Grouped matrix: 58 checks; 12 PASS, 5 FAIL, 40 BLOCKED and 1 SKIPPED. These grouped checks are separate from the 62 individual mocked Jest tests. See END_TO_END_TEST_REPORT.md for the full matrix.

On inspection, ports 5001 and 5002 had no listeners. A new audit-only MongoDB replica set was started on loopback port 27246 with a fresh data directory under `/private/tmp/coffeeshop-f154-3NxALb`; the backend ran from a temporary copy without the developer `.env` or uploads and used synthetic configuration, audit-only database and uploads on port 5001. The actual frontend was started with `yarn start` on port 5002, configured to call port 5001. The isolated backend reported successful MongoDB connection and startup; frontend development compilation and typechecking reported success. Frontend HTML and JS returned 200. Backend EJS pages, CSS and configured cross-origin headers were checked via HTTP. Static logo/favicon/default avatar/hero image and admin logo/CSS/JS returned 200 with expected content types.

All changes to database data and uploaded files were confined to this temporary environment using synthetic accounts and products. Existing project data, records, source files, CSS and configuration were not changed. The backend copy and both local application processes were stopped after testing. These HTTP/API checks do not execute React in a browser or prove browser-to-backend integration. Browser discovery returned no available browser; consequently all visual, responsive, accessibility runtime and screenshot checks are BLOCKED. No screenshots were generated or screenshot directory created.

Current isolated HTTP/API harness: 15 grouped checks; 12 passed and 3 failed. `API-EMPTY` got HTTP 404 for an unmatched product query where the audit expected a successful empty array; `API-ORDER` received orderTotal `104.99000000000001` for 2×25 + 49.99 + 5 delivery instead of exactly 104.99; `API-POINTS` observed a second PROCESS request increment points from 1 to 2. The order assertion stopped that first check before lifecycle completion; a separate `API-ORDER-FOLLOWUP` passed PAUSE → PROCESS → FINISH with an integer-valued order and verified the single point award. See F15_4_evidence/api-results.json and order-results.json.

Current frontend test command `CI=true yarn test --watchAll=false --runInBand src/App.test.tsx src/app/screen/productsPage/Products.test.tsx src/app/screen/productsPage/ChosenProduct.test.tsx src/app/screen/ordersPage/index.test.tsx src/app/components/headers/Basket.test.tsx src/app/screen/userPape/index.test.tsx`: exit 1; 6 suites, 5 passed / 1 failed; 62 tests, 61 passed / 1 failed / 0 skipped. The failing test uses `/products/example` with a mock product ID `coffee-1` and the detail component correctly refuses the mismatch. Mocked negative-request tests produced expected console.error output. This is jsdom coverage, not a browser journey.

F15.1 and F15.1A standalone report files were not found; the conversation records successful compilation and Hook corrections. F15.2 reports in the backend checkout document isolated API findings, including empty product 404 and repeated PROCESS points. F15.3 reports in this directory record a full mocked suite with 108/109 passing, a product route test fixture mismatch, decimal display discrepancy, image-less basket crash, stale batched basket updates and missing detail error feedback. Relevant frontend test suites were rerun in F15.4; they remain mocked and one fixture mismatch still fails. Older findings from F15.2/F15.3 are identified as prior evidence where not independently reproduced by the current API run.

| Requirement | Classification | Evidence and limit |
| --- | --- | --- |
| English | PARTIALLY IMPLEMENTED | English text exists, with no observed language switch; source inspection. |
| Uzbek | PARTIALLY IMPLEMENTED | Uzbek text exists alongside English, no observed switch; source inspection. |
| Korean | NOT IMPLEMENTED | No Korean locale or language switch found by source search. |
| Generic demo payment | IMPLEMENTED | Confirmation and PROCESS action exist in source and mocked tests; browser E2E blocked. |
| Payco demonstration | NOT IMPLEMENTED | No option or implementation found in source. |
| KakaoPay demonstration | NOT IMPLEMENTED | No option or implementation found in source. |
| Contact delivery | NOT IMPLEMENTED | Help form explicitly says demo and Send is disabled. |


No screenshots are available. Confirmed and carried-forward defects with severity and minimal recommendations are in E2E_BUG_REPORT.md. F15_4_evidence contains sanitized synthetic test output and the temporary harness as text.
