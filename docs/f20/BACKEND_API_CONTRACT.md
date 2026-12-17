# Backend API contract — source inspection

Reference: `../CoffeeShop/src/router.ts`, `controller/{product,order,memeber}.controller.ts`, `model/{Product,Order,Member,Auth,Like,View}.service.ts`, schemas, enums and `libs/utils/productOptions.ts`. Backend is read-only. These are source findings, not a live end-to-end certification.

| Method and route | Auth and request | Response |
| --- | --- | --- |
| GET /member/coffeeshop | public | member object |
| POST /member/signup | JSON nickname, phone, password | `{member, accessToken}` and cookie |
| POST /member/login | JSON nickname, password | `{member, accessToken}` and cookie |
| POST /member/logout | cookie | `{logout}`; clears cookie |
| GET /member/detail | cookie | member object |
| POST /member/update | cookie; multipart `memberNick`, `memberPhone`, `memberAddress`, `memberDesc`, optional `memberImage` | member object |
| GET /member/top-users | public | member array |
| GET /product/all | optional cookie; `order`, `page`, `limit`, optional `productCollection`, `search` | `{products}`; empty is 404 with `No data is found!` |
| GET /product/:productId | optional cookie | `{result}`; authenticated detail can record a view |
| POST /product/:productId/like | cookie | `{result: {productId, productLikes, isLiked}}` |
| DELETE /product/:productId/like | cookie | same wrapper |
| POST /order/create | cookie; array `{productId, variantId?, itemQuantity}` | `{order}`; server recalculates price |
| GET /order/getAll | cookie; `page`, `limit`, `orderStatus` | `{ordersList}` with `orderItems` and `productData` |
| POST /order/update | cookie; `{orderId, orderStatus}` | `{updatedOrder}` |

`productVariants` embed `_id`, `variantName`, optional size/type/volume/count/override, `variantPrice`, `variantAvailable`; shared mode uses `productCount`, legacy per-option uses `variantCount`. No options uses parent price/count. Created order items snapshot option fields, product name, price and quantity. Delivery is $5 for product subtotal below $100 and $0 otherwise; the backend calculates totals. Status transitions are PAUSE→PROCESS, PAUSE→DELETE and PROCESS→FINISH. Engagement mutations and authenticated detail require the backend engagement migration flag and indexes, and MongoDB transactions.

The backend source intentionally permits legacy product-level `NORMAL`/`SET` and old category values already in the database. It does not automatically map legacy categories or options. The earlier B19 contract describes per-option stock; B19.1 adds shared inventory. `productPrice` is the minimum enabled option price on new products, not necessarily the selected option price. No contact endpoint or payment-provider API is present.
