# Changelog

## 1.9.0: AI for test clients

**When you install this version:** AI is off until you set `AI_MODE=test` and a new `GEMINI_API_KEY`. Nothing else changes.

### Added
- The AI page is back in the coach's menu while AI is on: analysis of the last 30 days, recommendations and suggested plan changes, in English and Arabic. The AI answers in the coach's language.
- `AI_MODE` decides whose data may be sent: `off` (default), `test` (only clients that the coach marked as test clients) or `live` (every active client). Free AI plans may use the data they receive, so use `live` only with a paid plan. The rule is checked in the one place that talks to the AI service, for every feature, including the analysis after a check-in.
- `AI_PROVIDER` chooses `gemini` (default, needs only a key) or `langflow` (needs its own server, and can add documents to the question). `GEMINI_MODEL` changes the model.

### Changed
- The client's name, email and ids are no longer part of the question. Notes that the client wrote are, so they can contain personal details.
- Suggested plan changes are checked against the client's real plans. Changes that cannot be applied are left out, and the current values come from the plan.
- An AI answer that cannot be used is asked for once more.

### Fixed
- Without a nutrition plan, the AI was told made-up calorie and protein targets.
- Numbers that the AI sent as text were shown to the coach but not applied.
- Of two suggested changes for one exercise, only one could be applied.
- An answer that arrived after the coach chose another client appeared under that other client.

### API
- New: `PATCH /coach/clients/:id/test-client`.

## 1.8.0: One service for the website and the API

**When you install this version:** the API service now also serves the website, at its own address. On Render, delete `CLIENT_URL` and `CORS_ORIGIN` from that service, unless you use your own domain: the server finds its address by itself. The separate website service is no longer needed. `render.yaml` can create a new service with all the settings listed.

### Added
- The server serves the built website. `VITE_API_URL` is no longer needed online.
- In production the server checks its settings at the start. It stops when one is missing or unusable and names it, and it warns about settings that will not work well. Values are never shown.
- Email over HTTPS with Brevo (`BREVO_API_KEY`, `EMAIL_FROM_ADDRESS`), because free Render services block the usual email ports.
- `COACH_EMAIL` and `COACH_NAME` create the coach's account at the first start. The link for choosing a password is in the logs, and a new one is made at each start until a password is chosen.

### Changed
- Google sign-in is optional. Without its settings the button is hidden.

### Fixed
- `/auth-success`, the page after signing in with Google, would have sent the browser back to itself forever on a shared address.

## 1.7.0: One coach, without the old marketplace

**When you install this version:** there is no Admin role any more. Test databases from older versions must be filled again with the seeder. Remove `VITE_ADMIN_URL` from the website settings.

### Added
- The coach can delete a client permanently, after typing the client's email. This deletes the account, plans, logs, photos, check-ins and payments, so income totals go down too. To stop a login only, use Block.
- A new home page in English and Arabic: the coach's profile, what the client gets, how it works, and the real packages and prices.
- The client's support page opens WhatsApp with the coach.

### Removed
- Coach browsing, community posts, connections and the document library.
- The separate admin panel (`admin-client`) and the Admin role. Blocking and deleting clients, packages and payments belong to the coach.
- Typing in or changing an adherence score through the API.
- Claims on the home page that were not true, such as numbers of athletes, partner logos and a free trial, and links that led nowhere.
- A support email address that nobody had confirmed.
- The AI page is hidden from the coach's menu, not deleted.

### API
- `GET /users/coach` replaces `GET /users/coaches` and `GET /users/coaches/:id`.
- New: `DELETE /coach/clients/:id`.
- Removed: everything under `/admin`, `/community`, `/connections` and `/knowledge`; `POST /scores` and `PATCH /scores/:id`.

Everything removed can be found in the Git history, in version 1.6.0.

## 1.6.0: Progress by date range, correct scores and private photos

**When you install this version:** `SUPABASE_KEY` on the server must be the "service_role" (secret) key. The server creates a private bucket named `progress-photos` by itself; `SUPABASE_PROGRESS_BUCKET` changes the name. The website no longer uses any `VITE_SUPABASE_...` setting, so remove them. If photos were uploaded with an older version, delete the old public bucket.

### Added
- The coach chooses the days to look at: the last 7 days, 30 days, 3 months or 6 months, or any start and end date. The client's page and the check-ins page use the same filter, and the page address keeps it.
- Scores, totals, charts, workout history, food history, check-ins and photos all cover exactly those days, in Cairo time, with the first and last day included.
- Charts of the score per week, body weight, calories and weight lifted. Each one can also be shown as a table.
- Workout and food history have pages, so the whole period can be read.

### Changed
- The adherence score is calculated from the plans and the logs, and never typed in:
  - Workouts: done workouts out of planned ones, week by week from Monday to Sunday. Another day of the same week counts, and extra workouts do not make up for another week.
  - Nutrition: days with calories within 10% of the target. A day without a food log does not count as followed.
  - Every day is compared with the plan of that day. Days without a plan or a subscription are left out, and today is not missed until it is over.
  - No plan shows a dash, not 0%.
- The coach's feedback is saved with the calculated score of the last 7 days.
- AI reports use the same score. Before, they assumed 4 workouts a week.
- Progress photos go through the server to private storage. The client and the coach get links that stop working after an hour. Photos are made smaller before sending, which also removes the place where they were taken.

### Fixed
- Every feedback message created a new score, copied from the last one or 0.
- "Avg Weight" always showed 0 kg, and "Workout Sessions" never showed more than 10.
- Progress photos could be opened by anyone who had the address, and deleting one left its files in storage.
- Charts were empty, because the chart library did not support this version of React.
- On a computer, the hidden phone menu made every page unreadable for screen readers.

## 1.5.0: Exercise library, drafts, publishing and plan history

**When you install this version:** start from an empty database, or run `npm run seed` again on a test database. Old test plans have other states, and the database refuses two active plans for one client. After installing, the coach opens Workouts and adds the common exercises to their library with one button.

### Added
- The coach works on a draft that the client cannot see, and publishes it when it is ready, for a chosen number of weeks.
- Every published plan is a version that stays unchanged in the history. The client and the coach can read the previous plans.
- Any plan of any client can be copied into the editor.
- Drafts can be prepared for waiting and expired clients. Publishing needs an active client.
- An exercise library with English and Arabic names, muscle group, type and a video link. It starts with 41 common exercises, and exercises are archived, not deleted.
- Exercises can be dragged onto a day or added with a tap, which also works on a phone.
- Clients see the technique notes, the effort level (RPE) and the video link. "Log this day" opens the training log with the planned exercises filled in, and the log remembers which plan it belongs to.
- Leaving the editor with unsaved work keeps it as a draft.

### Fixed
- Changing to a client without a plan no longer keeps the previous client's exercises on the screen, where saving gave them to the wrong person.
- Editing in the planner no longer changes or deletes the client's real training logs.
- Editing a nutrition plan no longer shows half-finished work to the client or sets the protein, carbs and fat of its meals to zero.
- New nutrition plans no longer start with made-up meals and targets.
- Clients no longer see an ended plan as if it were the current one.

### Changed
- An approved AI suggestion publishes a new version of the plan it changes. It is refused if the coach published another plan in the meantime.
- The workout and nutrition editors, the client's plan pages and the printed plans are in English and Arabic.

### Removed
- The combined plan record and its `/plans` API. No screen used it.
- The sodium target and the separate nutrition notes, which were never saved. "Notes for the client" replaces them.

## 1.4.0: Packages, WhatsApp and activation by the coach

**When you install this version:** start from an empty database, or run `npm run seed` again on a test database. The database must be a replica set, because a payment and its subscription are saved together. MongoDB Atlas always is one; `server/.env.example` explains it for a local database. The Stripe settings are no longer used. After installing, the coach adds their WhatsApp number in their profile.

### Added
- The client's Subscription page shows the end date, the packages and the payment history. The button on a package opens WhatsApp with the request already written, in the client's language.
- The coach activates or renews a client from the client's page: package, amount, days, payment method, receipt number and a private note. The form shows the new end date before saving.
- Renewing early adds the days after the current end date, so the client loses nothing.
- Sending the same form twice counts once, and a receipt number cannot be used for two payments.
- The coach can cancel a payment entered by mistake, with a reason. It stays in the history, and only its unused days are taken back.
- The coach can end a subscription at once, and open a WhatsApp chat with a client.
- Clients are notified a week before, a day before and when their subscription ends. A page that is open unlocks as soon as the coach activates.

### Changed
- Prices are in Egyptian pounds.
- A payment keeps its own copy of the package name, price and days, so later package changes do not alter the history.
- The coach's WhatsApp number is sent to logged-in users only. The coach's private notes are never sent to clients.

### Removed
- Online card payment (Stripe).
- The Subscriptions screen of the admin panel. The coach now does this.

## 1.3.0: One coach, and client states

**When you install this version:** start from an empty database, or run `npm run seed` again on a test database. Old test databases hold several coaches and plans stored per coach. Create the real coach with `npm run create-coach -- coach@example.com "Full Name"`, which prints a link for choosing the password.

**Until 1.4:** subscriptions are still activated from the admin panel. The coach gets their own button for it in 1.4.

### Added
- Every client is waiting, active or expired. The state is calculated from the subscription dates each time, so it cannot be out of date.
- Waiting and expired clients keep reading their plans and history, and see why they cannot add anything. Only active clients can add, edit or delete records. Deleting your own progress photos is always allowed.
- The client list has a tab for each state with its number, the subscription end date, and a search over all clients by name, email or phone.
- The coach can block and unblock a client. Blocking signs the client out at once and keeps their history and subscription.
- The coach is notified when a new client has confirmed their email or joined with Google.

### Changed
- There is one coach, and the database refuses a second one. The coach sees every client in every state.
- New plans, logs added by the coach, and AI analysis need an active client.
- The knowledge library opens with the first subscription, and stays open after it ends.
- Daily reminders go to active clients only.
- The request limit is 1000 per visitor every 15 minutes instead of 100, because one page makes several requests.
- Plans, logs, check-ins, photos and scores no longer store a coach. Profiles no longer store a subscription status.
- Only client accounts can be erased from the admin panel. Their subscriptions, combined plans and logins are now erased too.

### Fixed
- Coach pages no longer show a shortened client list left over from another page.
- The client's page shows their phone, height, weight and age.
- Searching for characters such as "(" no longer causes an error.

## 1.2.0: Reliable login

**When you install this version:** everyone has to log in once more, and accounts with an unverified email must open the emailed link first. Sending email must work before real clients register.

### Added
- Several devices can be signed in at the same time. Logging out ends only the device in use.
- The password form in Settings now really changes the password, keeps this device signed in and signs out the others.
- "Send again" on the login page for a lost verification email.
- Without an email account, a development server prints emailed links in the terminal.

### Changed
- An email address must be verified before the first password login. Resetting a password by email also verifies it.
- The login survives closing the browser, for as long as `REFRESH_TOKEN_EXPIRY`.
- Requests that send an email are limited to 5 per visitor every 15 minutes.

### Fixed
- Pages load again after the login token expires: it is renewed once, and the failed requests are repeated.
- A sleeping server or a lost connection no longer logs the user out.
- Tabs of one browser share a renewed login, and follow a logout or a change of account.
- The password reset page no longer fails, or shows that an account exists, when the email cannot be sent.
- The verification page no longer reports a failure after succeeding in development.

### Security
- Refresh tokens are stored as hashes, and using an old one ends that session.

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
