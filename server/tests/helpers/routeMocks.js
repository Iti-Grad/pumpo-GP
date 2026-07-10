/**
 * Shared factories for route wiring tests.
 * Route tests mock auth/permission/validation middleware and all controllers,
 * then assert each endpoint hits the right handler through the right chain.
 */

/**
 * @description Middleware mock that records its name on req.mwChain and passes through
 */
export const passthroughMiddleware = (name) => (req, res, next) => {
    req.mwChain = [...(req.mwChain || []), name];
    next();
};

/**
 * @description Mock for auth.middleware — authenticates from x-test-role/x-test-user headers
 */
export const makeAuthMock = () => ({
    verifyJWT: (req, res, next) => {
        req.mwChain = [...(req.mwChain || []), "verifyJWT"];
        req.user = {
            _id: req.headers["x-test-user"] || "test-user-id",
            role: req.headers["x-test-role"] || "Customer",
            username: "testuser",
        };
        next();
    },
    optionalAuth: (req, res, next) => {
        req.mwChain = [...(req.mwChain || []), "optionalAuth"];
        req.user = req.headers["x-test-role"]
            ? { _id: req.headers["x-test-user"] || "test-user-id", role: req.headers["x-test-role"] }
            : null;
        next();
    },
});

/**
 * @description Mock for permission.middleware factories — records the call, passes through
 */
export const makePermissionMock = () => ({
    checkOwnership: (modelName) => passthroughMiddleware(`checkOwnership(${modelName})`),
    checkCoachCustomerAccess: (param = "customerId") => passthroughMiddleware(`checkCoachCustomerAccess(${param})`),
    checkCoachAdjustmentAccess: (param = "adjustmentId") => passthroughMiddleware(`checkCoachAdjustmentAccess(${param})`),
    verifyCoachOrClientAccess: async () => {},
});

/**
 * @description Mock for validation.middleware — validate() passes through, schemas is an
 * infinitely-nested proxy so any schemas.x.y lookup in route files resolves.
 */
export const makeValidationMock = () => {
    const schemaProxy = new Proxy(function () {}, {
        get(target, prop) {
            if (prop === Symbol.toPrimitive || prop === "toString") return () => "schema";
            return schemaProxy;
        },
        apply: () => schemaProxy,
    });
    return {
        validate: (schema, source) => passthroughMiddleware(source ? `validate(${source})` : "validate"),
        schemas: schemaProxy,
    };
};

/**
 * @description Build controller mocks: each named handler replies 200 with a marker payload
 * echoing the middleware chain and authenticated role, so tests can assert wiring.
 */
export const makeControllerMock = (handlerNames) =>
    Object.fromEntries(
        handlerNames.map((name) => [
            name,
            (req, res) =>
                res.status(200).json({
                    handler: name,
                    mwChain: req.mwChain || [],
                    role: req.user?.role ?? null,
                }),
        ])
    );
