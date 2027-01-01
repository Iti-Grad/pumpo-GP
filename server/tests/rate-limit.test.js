import "./helpers/env.js";
import { test } from "node:test";
import assert from "node:assert/strict";

test("behind the hosting proxy, each visitor has their own request limit", async () => {
    process.env.NODE_ENV = "production";
    const { createApp } = await import("../app.js");
    const server = createApp().listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    const hit = (ip) => fetch(`http://127.0.0.1:${server.address().port}/api/health`, { headers: { "X-Forwarded-For": ip } });
    try {
        for (let i = 0; i < 105; i++) await (await hit("203.0.113.1")).text();
        assert.equal((await hit("203.0.113.1")).status, 429, "one visitor is still limited");
        assert.equal((await hit("203.0.113.2")).status, 200, "another visitor is not affected");
    } finally {
        server.closeAllConnections();
        server.close();
    }
});
