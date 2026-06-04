# Story Card: US1.5 Profile Customization & Address Configuration

## 1. Description
* **As an** Authenticated User (Customer, Coach, Admin),
* **I want to** view/update my profile data (age, weight, height, gender, goals) and configure my default address listings,
* **So that** the platform customizes my dashboard views and shipping details.

---

## 2. Acceptance Criteria
1. **Given** a user is logged in with valid credentials,
2. **When** they navigate to `/profile` on the client,
3. **Then** the page sends `GET /api/v1/users/profile` and populates the fields.
4. **And** clicking "Update Profile" validates inputs via `@pumpo/shared` schema constraints and sends a `PATCH /api/v1/users/update-profile`.
5. **And** adding/editing address lines updates the address array via `POST /api/v1/users/address`, setting `isDefault` states.

---

## 3. Dependencies
* **Upstream**: `US1.3` (Session authorization routing must exist)
* **Downstream**: `US2.2` (Coach client profile card retrieval)

---

## 4. Risks & Mitigations
* **Risk**: Profile changes are not saved due to validation schemas mismatch between front and back.
* **Mitigation**: Shared Zod validation schema (@pumpo/shared) must be imported directly into react-hook-form resolvers on the client.

---

## 5. Technical Notes
* **Frontend Endpoint**: `PATCH /api/v1/users/update-profile`
* **Theme variables**: Material UI (MUI v9) text field wrappers and buttons must inherit theme colors (`var(--mui-palette-primary-main)`).

---

## 6. Verification & Validation Checklist
- [ ] Profile retrieves correct user values.
- [ ] Validation errors trigger red states on form fields.
- [ ] Setting a new address as default toggles the prior default address `isDefault` property to false.
