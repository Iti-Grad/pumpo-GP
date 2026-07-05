# Implementation Plan - Separated Profile Architecture Gaps & Mismatch Fixes

This plan details the steps required to complete the transition of the Pumpo platform to the **Separated Profile** architecture, resolving data schema mismatches, fixing authentication bugs, and building missing endpoints.

## User Review Required

No breaking API structural changes are introduced. All edits are backward-compatible refactorings to align controllers, models, and validations.

---

## Proposed Changes

### Database Models

#### [MODIFY] [User.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/User.model.js)
- Update the `phoneNumber` virtual to map to `this.profile?.phone` (since the Profile schema defines this field as `phone` instead of `phoneNumber`).

#### [MODIFY] [Score.model.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/models/Score.model.js)
- Add `aiFeedback: String` to the `AdherenceScore` schema to align with `CoachService.submitAdherenceScore` and `submitAdherenceScore` controller parameters.

---

### Authentication & Services

#### [MODIFY] [auth.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/auth.service.js)
- **Registration**: Modify `Profile.create` inside `registerUser` to map `phoneNumber` or `phone` parameter to the `phone` attribute of the Profile schema.
- **Login**: Update `loginUser` to support phone number logins. Since `phoneNumber`/`phone` is no longer a field on the `User` model, we will:
  1. Check if `phoneNumber` or `phone` is provided in the credentials.
  2. If so, query the `Profile` collection first to locate the `Profile` with that phone number and resolve the associated `userId`.
  3. Query the `User` collection using the resolved `userId`.

#### [MODIFY] [user.service.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/services/user.service.js)
- **Update Profile**: Update `updateProfile` to write biometric/physical properties (`age`, `weight`, `height`, `gender`, `medicalConditions`, `fitnessGoal` / `goals`) as well as `phone`/`fullName` to the `Profile` document.
- **Coaches List**: Add a `getCoaches()` method to query all users with the role `Coach` and populate their profiles, so customers can view available coaches.

---

### Routing & Controllers

#### [MODIFY] [user.controller.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/controllers/user.controller.js)
- Implement the `getCoaches` controller action to invoke `UserService.getCoaches()` and return the list of coaches.

#### [MODIFY] [user.routes.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/routes/user/user.routes.js)
- Add the `GET /coaches` route mapping to the new `getCoaches` controller action.

---

### Validations

#### [MODIFY] [validation.schema.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/validations/validation.schema.js)
- **`schemas.user.updateProfile`**: Extend the Joi schema to allow optional physical/biometric attributes (`age`, `weight`, `height`, `gender`, `medicalConditions`, `fitnessGoal`, `phoneNumber`).
- **`schemas.coach.submitAdherenceScore`**: Extend to support both `feedback` and `aiFeedback` fields to ensure compatibility with controller inputs.

---

## Verification Plan

### Automated Tests / Scripts
- Run the database seeder to verify data integrity:
  ```powershell
  npm run seed --workspace=server
  ```

### Manual Verification
- Verify that standard email/username login still functions successfully.
- Verify that phone number login functions successfully.
- Verify that retrieving user profiles correctly returns all fields, including phone number and biometric inputs.
- Verify that the `GET /api/v1/users/coaches` endpoint returns all registered coaches with their populated profile details.
