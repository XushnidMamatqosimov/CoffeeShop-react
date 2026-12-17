# Member and settings

The actual directory is `src/app/screen/userPape`. Existing mocked tests pass for guest redirect, profile fields, synthetic png/jpeg previews, unsupported file/cancel behavior, update credentials and multipart body, successful context/storage synchronization, failed and stale response protection. Navbar synchronization has mocked coverage in `src/App.test.tsx`. No real profile or uploaded file was modified; browser upload and live backend persistence are BLOCKED.

`Settings.tsx:35-43` validates image MIME type and maintains a preview; `:45-72` checks required fields, session state, response identity, updates memberData via the service and synchronizes context. The pre-existing console errors emitted in negative test cases are retained in the raw test log and do not by themselves prove unexpected browser runtime errors.
