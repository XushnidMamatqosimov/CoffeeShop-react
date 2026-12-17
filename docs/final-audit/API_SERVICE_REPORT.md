# API service contracts

`src/lib/config.ts` reads REACT_APP_API_URL; environment keys are configured but private values are omitted. `services.test.ts` passed with mocked Axios for service request mapping, wrappers and failures. Compare `CoffeeShop/docs/final-audit/API_CONTRACT_REPORT.md` and current backend router. No current live requests were made.

| Frontend method | Backend contract |
| --- | --- |
| MemberService.getCoffeeShop/getTopUsers | GET direct member object / array |
| MemberService.signup/login | credentialed POST, `{member, accessToken}` |
| MemberService.logout | credentialed POST, `{logout}` |
| MemberService.updateMember | credentialed multipart POST, `memberImage`, direct member object |
| ProductService.getProducts | GET `page`, `limit`, `order`, optional collection/search; `{products}` |
| ProductService.getProduct | credentialed GET `product/:id`, `{result}` |
| OrderService.createOrder | credentialed POST array `{itemQuantity,itemPrice,productId}`, `{order}` |
| OrderService.getMyOrders/updateOrder | credentialed requests, `{ordersList}` / `{updatedOrder}` |

Product list GET omits `withCredentials` (`ProductService.ts:17`), unlike detail (`:27`). With cross-origin cookies this can omit authenticated list `isLiked`; not browser-tested. No frontend Like/Unlike service methods were found. F15.2 observed the backend returns 404 for no product matches; current Products catches any error and clears its list, displaying the same empty message for an outage and no data. No live contract compatibility was established in this run.
