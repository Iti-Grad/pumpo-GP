# Story Card: US4.3 Weekly Adherence & AI Feedback (RAG)

## 1. Description
* **As an** Authenticated Coach,
* **I want to** submit a weekly adherence score (workout/nutrition compliance) and trigger an automated AI RAG review,
* **So that** my client receives data-grounded weekly feedback.

---

## 2. Acceptance Criteria
1. **Given** a coach is logged in and viewing client details,
2. **When** they click "Submit Adherence Score", input compliance (0-100), and hit save,
3. **Then** the page sends `POST /api/v1/coach/adherence-score` to the backend.
4. **And** the server generates the review by querying the coach's uploaded PDFs in the `KnowledgeBase` and user's weekly logs.
5. **And** the response returns the generated `aiFeedback` string to render on the client.

---

## 3. Dependencies
* **Upstream**: `US4.1` (Supabase PDF upload must exist), `US3.1`, `US3.2`
* **Downstream**: `US4.4`

---

## 4. Risks & Mitigations
* **Risk**: Open AI query times out or fails on missing knowledge items.
* **Mitigation**: Handle missing PDF exceptions gracefully by falling back to generalized coaching feedback.

---

## 5. Technical Notes
* Express Route: `POST /api/v1/coach/adherence-score`
* Database Entity: `AdherenceScore` collection (linked to `User`).

---

## 6. Verification & Validation Checklist
- [ ] Submitting invalid scores (e.g. 150) throws 400 validation error.
- [ ] AI feedback is saved correctly to the database.
- [ ] Client can read their own weekly adherence ratings.
