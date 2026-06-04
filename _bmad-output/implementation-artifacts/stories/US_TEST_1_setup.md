# Story Card: US_TEST_1 Setup Test Runner & Mocks

## 1. Description
* **As a** Software Development Team,
* **I want to** scaffold the backend and shared tests execution configurations using BMad Test Architect (tea),
* **So that** we can write unit, integration, and E2E regression checks.

---

## 2. Acceptance Criteria
1. **Given** test directories are defined under the server and client packages,
2. **When** the developer runs `npm run test` from the workspace root,
3. **Then** the native Node.js test runner scans the workspace and executes all `.test.js` files.
4. **And** database connection logic checks for a mock database URL (`MONGODB_URI_TEST`) to prevent data contamination.

---

## 3. Dependencies
* **Upstream**: None.
* **Downstream**: `US_TEST_2`, `US_TEST_3`, and all other implementation tasks.

---

## 4. Risks & Mitigations
* **Risk**: Running tests drops local dev database.
* **Mitigation**: Prevent tests from running if `NODE_ENV` is not `"test"`. Use in-memory MongoDB server or specific test DB aliases.

---

## 5. Technical Notes
* Use native `node:test` and `node:assert` modules for lightweight ESM testing execution without complex transpile libraries.

---

## 6. Verification & Validation Checklist
- [ ] Running tests in workspaces returns a clean zero exit code.
- [ ] No database mutations leakage to local dev environments.
