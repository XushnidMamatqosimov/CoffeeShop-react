# Engagement

`PopularDishes.tsx` and `NewDishes.tsx` display productViews; catalog and detail show productViews and, when present, productLikes. Mocked tests confirm returned fields are preserved and selected views/likes appear; no frontend manual view increment was found. Backend detail requests use credentials and backend is responsible for view updates.

Current source has no Like or Unlike UI, no Like/Unlike ProductService calls and no `isLiked` rendering in these components; the backend routes exist. Successful/failed/pending/guest clicks, repeated clicks and Redux synchronization are therefore BLOCKED as interaction tests, and the missing functionality is recorded in FRONTEND_BUG_REPORT.md. Product list omits credentials; cross-origin personalization remains unverified. F15.2 isolated backend engagement results do not prove current frontend integration.
