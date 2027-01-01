# Changelog

## 1.1.0: Safety and tests

### Added
- Automated tests for login, access rules, plans, logs, check-ins and request limits. Run them with `npm test`; the first run downloads a temporary database.
- `server/app.js` builds the app separately from starting it, so tests run the real routes.

### Security
- Passwords, tokens and reset codes are never loaded or returned by default.
- Signing in with Google removes the password of an account whose email was never verified.
- Resetting a password signs out every device.
- Clients can no longer change the owner, coach or review status of their records.
- Plans, scores and AI feedback are limited to the client and their own coach.
- A check-in can only use the client's own photos.
- Updates are validated the same way as new records.
- Printed plans show names and notes as plain text.
- Each visitor has their own request limit when hosted behind a proxy.
- The seed script refuses to run in production, and refuses to wipe a remote database without `--force`.

### Changed
- Mongoose 8 to 9, Nodemailer 8 to 11, and other security updates.
- Removed 8 unused server packages.
- The lockfile now supports Linux, macOS and Windows builds.
- `.env.example` lists every setting the server reads, with the correct `MONGODB_URI` name.

### Fixed
- Password login on a Google-only account is refused properly instead of causing a server error.
- Creating a combined plan no longer saves it and then reports an error.
- A failed login no longer starts an endless loop of token refresh requests (from `login-refresh-loop`).
- Logging out always clears the session in the browser, even if the server does not answer (from `login-refresh-loop`).
- The API accepts browser requests only from the addresses in `CORS_ORIGIN` or `CLIENT_URL` (from `login-refresh-loop`).

### Before updating a running server
- Set `NODE_ENV=production`.
- Set `TRUST_PROXY_HOPS` if the host uses more than one proxy.

## 1.0.0
- Original multi-coach platform.
