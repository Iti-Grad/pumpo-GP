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
        for (let i = 0; i < 1005; i++) await (await hit("203.0.113.1")).text();
        assert.equal((await hit("203.0.113.1")).status, 429, "one visitor is still limited");
        assert.equal((await hit("203.0.113.2")).status, 200, "another visitor is not affected");
    } finally {
        server.closeAllConnections();
        server.close();
    }
});

test("only the configured website may call the API with cookies", async () => {
    const { createApp } = await import("../app.js");
    const server = createApp().listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    const allowedOrigin = async (origin) => {
        const res = await fetch(`http://127.0.0.1:${server.address().port}/api/v1/auth/login`, {
            method: "OPTIONS", headers: { Origin: origin, "Access-Control-Request-Method": "POST" },
        });
        return res.headers.get("access-control-allow-origin");
    };
    try {
        assert.equal(await allowedOrigin("http://localhost:5173"), "http://localhost:5173");
        assert.equal(await allowedOrigin("https://other.example.com"), null);
    } finally {
        server.closeAllConnections();
        server.close();
    }
});
