# Integration matrix

Status is based on source comparison and focused mocked tests, not proof of a live workflow.

| Feature | Component | Service | Endpoint | Status |
| --- | --- | --- | --- | --- |
| Sign up / sign in | `components/auth/index.tsx` | MemberService | POST /member/signup, /member/login | Source matched; live BLOCKED |
| Sign out / session refresh | `App.tsx`, `context/ContextProvider.tsx` | MemberService | POST /member/logout, GET /member/detail | Source matched; live BLOCKED |
| Profile and upload | `userPape/Settings.tsx` | MemberService | POST /member/update | Source matched; live BLOCKED |
| CoffeeShop / top users | `homePage/index.tsx` | MemberService | GET /member/coffeeshop, /member/top-users | Source matched; live BLOCKED |
| Popular / new and menu list | `homePage/index.tsx`, `productsPage/Products.tsx` | ProductService | GET /product/all | Source matched; live BLOCKED |
| Detail / options / views | `productsPage/ChosenProduct.tsx` | ProductService | GET /product/:productId | Source matched; UI/live BLOCKED |
| Like / unlike | `productsPage/ChosenProduct.tsx` | ProductService | POST/DELETE /product/:productId/like | Source matched; UI/live BLOCKED |
| Basket / create | `components/headers/Basket.tsx`, `hooks/useBasket.ts` | OrderService | POST /order/create | Focused basket tests PASS; live BLOCKED |
| List / actions | `ordersPage/*` | OrderService | GET /order/getAll, POST /order/update | Source matched; live BLOCKED |
| Help / contact | `helpPage/index.tsx` | none | none | Demonstration only, no message delivery |

Account-specific like state is re-fetched when the detail or catalog mounts or the member ID changes; cross-slice propagation of a like result has not been implemented and needs verification. Home sections do not yet distinguish all loading, empty and failure states.
