# Server Unit Tests

Vitest unit tests for every route, controller, and service in the backend. No database or
network access is needed — mongoose models, external SDKs (Stripe, Supabase, nodemailer,
Socket.IO, Langflow/Gemini fetch), and cross-layer dependencies are all mocked.

## Running

```bash
# from the repo root
npm test --workspace=server

# or from server/
npm test              # single run
npm run test:watch    # watch mode
npm run test:coverage # with V8 coverage
```

## Layout

```
tests/
├── helpers/
│   ├── mockExpress.js   # fake req/res/next + runController + expectApiError
│   ├── mockQuery.js     # thenable mongoose query-chain mock (.populate().lean() etc.)
│   └── routeMocks.js    # middleware/controller mocks for route wiring tests
└── unit/
    ├── services/        # services with models + collaborators mocked
    │   ├── aggregations/
    │   └── analysis/
    ├── controllers/     # controllers with services mocked (req/res level)
    └── routes/          # route wiring via supertest: auth → roles → validation → handler
```

## Conventions

- **Services**: mock the mongoose models (`vi.mock("../../../models/X.model.js", ...)`) and
  assert business logic — filters, error statuses (`rejects.toMatchObject({ statusCode })`),
  cascades, notifications.
- **Controllers**: mock the services, drive the handler with `mockRequest`/`mockResponse`,
  and use `runController` (which awaits the asyncHandler microtask) plus `expectApiError`
  for error paths.
- **Routes**: mock auth/permission/validation middleware to record their names on
  `req.mwChain`, mock controllers to echo `{ handler, mwChain, role }`, then assert each
  endpoint hits the right handler through the right middleware chain. Role gating uses the
  real `role.middleware.js` — set the `x-test-role` header to choose the caller's role.
- Mock implementations that must survive `mockReset` (configured globally) belong in the
  `vi.mock` factory as real implementations, e.g. `vi.fn(async () => ({}))` — not
  `vi.fn().mockResolvedValue({})`, which gets wiped between tests.
