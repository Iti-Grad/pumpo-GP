import { vi } from "vitest";

/**
 * @description Build a fake Express request object for controller unit tests
 */
export const mockRequest = (overrides = {}) => ({
    body: {},
    params: {},
    query: {},
    cookies: {},
    headers: {},
    user: null,
    ...overrides,
});

/**
 * @description Build a fake Express response object with chainable spies
 */
export const mockResponse = () => {
    const res = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    res.send = vi.fn().mockReturnValue(res);
    res.cookie = vi.fn().mockReturnValue(res);
    res.clearCookie = vi.fn().mockReturnValue(res);
    res.redirect = vi.fn().mockReturnValue(res);
    res.setHeader = vi.fn().mockReturnValue(res);
    return res;
};

export const mockNext = () => vi.fn();

/**
 * @description Invoke an asyncHandler-wrapped controller and wait for it to settle.
 * Returns the next() spy so callers can assert on forwarded errors.
 */
export const runController = async (handler, req, res) => {
    const next = mockNext();
    await handler(req, res, next);
    // asyncHandler forwards rejections via Promise.catch on the microtask queue
    await new Promise((resolve) => setImmediate(resolve));
    return next;
};

/**
 * @description Assert that the controller forwarded an ApiError with the given status to next()
 */
export const expectApiError = (next, statusCode, messageIncludes) => {
    if (!next.mock.calls.length) {
        throw new Error(`Expected next() to be called with an error (status ${statusCode}), but it was never called`);
    }
    const err = next.mock.calls[0][0];
    if (!err) {
        throw new Error(`Expected next() to receive an error, got: ${err}`);
    }
    if (err.statusCode !== statusCode) {
        throw new Error(`Expected error status ${statusCode}, got ${err.statusCode} (message: "${err.message}")`);
    }
    if (messageIncludes && !String(err.message).includes(messageIncludes)) {
        throw new Error(`Expected error message to include "${messageIncludes}", got "${err.message}"`);
    }
    return err;
};
