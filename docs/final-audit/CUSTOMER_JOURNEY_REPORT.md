# Customer journeys

Every customer browser journey is BLOCKED: no browser was available. This includes Home → Products → detail, signup/login/logout/refresh, search/sort/pagination and navigation, basket persistence, order creation, demo payment, completion, cancellation confirmations and profile preview/synchronization. No browser console, visual state or screenshots were observed.

Isolated API-only results: synthetic registration/login/detail/logout and multipart profile update/image retrieval passed; list search/collection/price sorting/pagination and product detail passed; unique views and likes/unlikes persisted for synthetic users; separate cancellation passed; an integer-valued order passed PAUSE → PROCESS → FINISH and gained one point. These do not prove that the React UI completed those journeys. Relevant mocked React suites were 61/62 passing; see END_TO_END_TEST_REPORT.md and F15_4_evidence.

The API returned 404 on an empty search; a multi-item decimal order produced 104.99000000000001 instead of 104.99. Prior F15.3 component checks found basket one-decimal rounding, image-less item crash, batched basket update loss, and missing detail-error feedback; see E2E_BUG_REPORT.md. Source inspection found no customer Like/Unlike controls or service methods despite backend routes.
