# Test results

Run from CoffeeShop-react using Yarn; no shared database writes were performed.

| Check | Classification | Result |
| --- | --- | --- |
| `yarn tsc --noEmit` | PASS | exit 0 after final code changes |
| `yarn build` | PASS | exit 0; compiled successfully, no ESLint warnings in final build |
| `CI=true yarn test --watchAll=false --runInBand --runTestsByPath src/app/hooks/useBasket.f20.test.ts src/lib/productOptions.test.ts` | PASS | exit 0; 2 suites, 5 tests |
| `CI=true yarn test --watchAll=false --runInBand` | FAIL | exit 1; 12 suites failed, 5 passed; 66 tests failed, 48 passed. The failures include prior Uzbek text and behavior expectations, legacy enum/query and basket payload expectations, and context/test setup assumptions. They have not all been investigated and may include real regressions. |
| Browser, responsive widths, keyboard navigation | BLOCKED | Browser selection returned `No browser is available`; shell requests to localhost:5001 and :5002 could not connect despite listeners reported by `lsof`. No viewport was verified. |
| Signup, login, logout, profile, live products, option selection, checkout, orders, likes/views | BLOCKED | No reachable isolated test environment; no production/shared database records were created or modified. |
| Database-managed English content / migration status | NOT TESTED | No live database audit in this task. B19.1 report is historical evidence only. |

The full suite still needs test-by-test reconciliation and investigation. Passing the focused tests and compilation does not establish full integration or responsive correctness.
