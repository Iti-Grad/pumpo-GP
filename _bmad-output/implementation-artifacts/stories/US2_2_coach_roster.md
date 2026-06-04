# Story Card: US2.2 Coach Client Roster View

## 1. Description
* **As an** Authenticated Coach,
* **I want to** view a paginated, filterable, and searchable client list and open their profile details,
* **So that** I can monitor client compliance.

---

## 2. Acceptance Criteria
1. **Given** a coach is logged in,
2. **When** they navigate to `/coach/roster`,
3. **Then** the page sends `GET /api/v1/coach/my-customers` with default query parameters.
4. **And** searching a name/email or filtering by planType updates the query parameters and sends a new request.
5. **And** clicking a client card routes the coach to `/coach/clients/:id`, retrieving details via `GET /api/v1/coach/customer-details/:id` after ownership checks.

---

## 3. Dependencies
* **Upstream**: `US1.5`
* **Downstream**: `US2.5`, `US3.3`, `US4.3`

---

## 4. Risks & Mitigations
* **Risk**: Coaches query profiles of clients they do not own.
* **Mitigation**: Backend service (`coach.service.js`) must validate ownership before returning records.

---

## 5. Technical Notes
* Use standard Material UI Grid and Card components.
* Ensure pagination is bound to router search parameters.

---

## 6. Verification & Validation Checklist
- [ ] Client list displays name, email, planType, and active status.
- [ ] Unauthorized request to client profile throws 403 Forbidden.
- [ ] Pagination successfully increments.
