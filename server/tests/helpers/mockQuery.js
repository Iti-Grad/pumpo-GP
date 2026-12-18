import { vi } from "vitest";

/**
 * @description Create a thenable mongoose-style query mock so chains like
 * Model.findById(id).populate("x").select("y").lean() resolve to `result`.
 */
export const mockQuery = (result) => {
    const query = {};
    const chainable = [
        "populate", "select", "sort", "skip", "limit", "lean",
        "session", "where", "equals", "in", "exists", "setOptions",
    ];
    for (const method of chainable) {
        query[method] = vi.fn().mockReturnValue(query);
    }
    query.exec = vi.fn().mockImplementation(() => Promise.resolve(result));
    query.then = (resolve, reject) => Promise.resolve(result).then(resolve, reject);
    query.catch = (reject) => Promise.resolve(result).catch(reject);
    return query;
};

/**
 * @description Create a rejecting query mock for error-path tests
 */
export const mockQueryError = (error) => {
    const query = mockQuery(null);
    query.exec = vi.fn().mockImplementation(() => Promise.reject(error));
    query.then = (resolve, reject) => Promise.reject(error).then(resolve, reject);
    return query;
};
