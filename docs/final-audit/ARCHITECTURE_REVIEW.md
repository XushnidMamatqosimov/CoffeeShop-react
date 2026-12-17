# Architecture review

Backend uses `server.ts` → Express `app.ts` → customer/admin routers → controllers → service classes → Mongoose schemas under `src/schema`; shared types/enums/config are under `src/libs` and utilities under `src/libs/utils`. There is no top-level `src/utils` directory. Admin is EJS SSR with `src/views` and `src/public`, authenticated with Express sessions. Frontend has `src/index.tsx` provider hierarchy (Redux → context → Material Theme → Joy CssVars → CssBaseline → BrowserRouter); `src/app/App.tsx` routes pages, store registers homePage/productsPage/ordersPage, context owns authMember/orderBuilder, `useBasket` owns App-level basket, and Axios service classes wrap API calls. Existing technical names `MaterailTheme`, `userPape`, `memeber.controller.ts`, `Viwe.model.ts` and collection `oderItems` were preserved.

Separation exists, with known risks: order service trusts client prices and has unrounded totals; `Order.create` and item inserts are separate writes without an evident transaction/rollback, so partial-persistence behavior is a source-based risk not verified through failure injection. Product views/likes use per-member compound unique indexes and transactions gated by readiness; deployment setup and historical counters are unverified. Product list omits Axios `withCredentials`, a cross-origin personalization risk not browser-tested. Redux state/actions/selectors and context flows have mocked tests, not live-browser verification. `redux-logger` is registered without an obvious production guard; assess logging and sensitive state handling. Error, loading and stale-response behavior is inconsistent across pages. No broad rewrite is recommended in this audit.


Node v26.8.1, npm 11.19.0, Yarn 1.22.22. Installed frontend React/React DOM 19.3.1, Redux Toolkit 2.9.0, React Redux 9.2.0, React Router DOM 5.3.4, TypeScript 4.9.5, react-scripts 5.0.1 and Axios 0.34.0. Backend Express 5.3.0, Mongoose 9.13.3, TypeScript 7.0.2 and ts-node uses the TypeScript 6.0.3 alias. `yarn.lock` and backend `package-lock.json` exist; no packages were installed or upgraded. Version compatibility is limited to observed builds/tests; no vulnerability audit or production platform support certification was performed.

Backend reads PORT, MONGO_URL, SESSION_SECRET, SECRET_TOKEN; frontend reads PORT and REACT_APP_API_URL. Only key presence was inspected, not secret values. F15.4 started an isolated backend at 5001 and frontend at 5002; neither port was listening at the F15.5 check. Server waits for Mongoose before listening. EJS/public assets are copied into dist; uploads are served from runtime `./uploads`, so writable persistent storage/working directory require a deployment plan. Like/View models disable auto-index/auto-create; authenticated engagement requires explicit readiness configuration, unique indexes and transaction-capable MongoDB. Existing deployment settings, data integrity and index state were not inspected.

Customer authentication signs a JWT with SECRET_TOKEN, sets accessToken cookie with 24-hour maxAge and `httpOnly: false`, and frontend uses cookie plus memberData context/localStorage. Secure/SameSite are not explicitly configured in those cookie calls. Logout clears the cookie; no revocation mechanism is shown in the inspected code. Admin uses an Express session backed by MongoDB with a 12-hour cookie. CORS reflects origin with credentials in source. These are actual configuration observations, not a claim that an exploit was executed; specialist security review, CSRF/CORS/cookie policy, secrets and HTTPS deployment remain prerequisites.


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
