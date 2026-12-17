# UI and UX

Browser review of navigation, modal behavior, error feedback, images, cart, order status and profile flow is BLOCKED. The isolated API run cannot verify customer-visible behavior. Previous mocked component evidence found one-decimal basket totals, a missing-image crash, blank detail failure and catalog failures shown as an empty state; details and recommendations are in E2E_BUG_REPORT.md. Source indicates generic demo payment has a confirmation and no real charge, while Help contact is explicitly demo-only with disabled Send.

Existing test output covers mocked navbar, login/signup, search, order confirmations and profile updates, but is not a live UX pass. Like/Unlike controls are absent in the inspected customer components. Footer branding exists in source, while contact and social content have placeholders or no active links; visual accuracy was not checked.
