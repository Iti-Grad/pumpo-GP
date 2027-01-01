import "./helpers/env.js";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { request, startTestServer, stopTestServer } from "./helpers/harness.js";

const { checkSettings, fillSettings } = await import("../config/env.js");
const { createApp } = await import("../app.js");
const { CoachAccountService } = await import("../services/coachAccount.service.js");
const { sendEmail } = await import("../services/email.service.js");
const { User } = await import("../models/User.model.js");

const GOOD = {
    MONGODB_URI: "mongodb+srv://u:p@example.net/pumpo",
    ACCESS_TOKEN_SECRET: "a".repeat(40),
    REFRESH_TOKEN_SECRET: "b".repeat(40),
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_KEY: "sb_secret_x",
    RENDER: "true",
    RENDER_EXTERNAL_URL: "https://pumpo.onrender.com",
    BREVO_API_KEY: "k",
    EMAIL_FROM_ADDRESS: "coach@example.com",
    GOOGLE_CLIENT_ID: "g",
    GOOGLE_CLIENT_SECRET: "s",
};
const check = (changes) => checkSettings(fillSettings({ ...GOOD, ...changes }));

let website;
let server;
let site;

before(async () => {
    await startTestServer();
    website = fs.mkdtempSync(path.join(os.tmpdir(), "website-"));
    fs.mkdirSync(path.join(website, "assets"));
    fs.writeFileSync(path.join(website, "index.html"), "<title>PUMPO</title>");
    fs.writeFileSync(path.join(website, "assets", "app.js"), "1");
    await new Promise((resolve) => { server = createApp({ website }).listen(0, "127.0.0.1", resolve); });
    site = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    server?.closeAllConnections();
    server?.close();
    fs.rmSync(website, { recursive: true, force: true });
    await stopTestServer();
});

test("good settings pass, and the service address fills in the rest", () => {
    const env = fillSettings({ ...GOOD });
    assert.equal(env.CLIENT_URL, "https://pumpo.onrender.com");
    assert.equal(env.GOOGLE_CALLBACK_URL, "https://pumpo.onrender.com/api/v1/auth/google/callback");
    assert.deepEqual(checkSettings(env), { errors: [], warnings: [] });
});

test("a missing or unusable setting is named, and its value is never shown", () => {
    for (const key of ["MONGODB_URI", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET", "SUPABASE_URL", "SUPABASE_KEY"]) {
        const { errors } = check({ [key]: " " });
        assert.equal(errors.length, 1);
        assert.match(errors[0], new RegExp(`^${key} is missing`));
    }
    const { errors } = check({ MONGODB_URI: "my-private-value", SUPABASE_URL: "example.supabase.co", EMAIL_FROM_ADDRESS: "" });
    assert.equal(errors.length, 3);
    assert.ok(!errors.join().includes("my-private-value"));
});

test("settings that start but do not work give a warning", () => {
    const anonKey = `x.${Buffer.from(JSON.stringify({ role: "anon" })).toString("base64url")}.x`;
    assert.match(check({ SUPABASE_KEY: anonKey }).warnings.join(), /SUPABASE_KEY is the public key/);
    assert.match(check({ CLIENT_URL: "https://old-site.onrender.com/" }).warnings.join(), /CLIENT_URL/);
    assert.match(check({ BREVO_API_KEY: "" }).warnings.join(), /cannot send email/);
    assert.match(check({ GOOGLE_CLIENT_ID: "" }).warnings.join(), /Google sign-in is off/);
});

test("the server also serves the website, and never hides an unknown API address", async () => {
    for (const page of ["/", "/login", "/coach/dashboard/clients", "/auth-success?token=x", "/reset-password?token=x"]) {
        const res = await fetch(site + page, { redirect: "manual" });
        assert.equal(res.status, 200, page);
        assert.match(await res.text(), /PUMPO/);
        assert.equal(res.headers.get("cache-control"), "no-cache");
    }
    const asset = await fetch(`${site}/assets/app.js`);
    assert.match(asset.headers.get("cache-control"), /immutable/);
    assert.match(asset.headers.get("content-security-policy"), /img-src 'self' data: blob: https:/);
    assert.equal((await fetch(`${site}/assets/old.js`)).status, 404);
    assert.equal((await fetch(`${site}/api/v1/nothing`)).status, 404);
    assert.equal((await (await fetch(`${site}/health`)).json()).status, "OK");
});

test("without Google settings the sign-in option is off", async () => {
    assert.equal((await request("GET", "/auth/options")).body.data.google, true);
    const id = process.env.GOOGLE_CLIENT_ID;
    process.env.GOOGLE_CLIENT_ID = "";
    try {
        assert.equal((await request("GET", "/auth/options")).body.data.google, false);
        assert.equal((await request("GET", "/auth/google")).status, 404);
        createApp();
    } finally {
        process.env.GOOGLE_CLIENT_ID = id;
    }
});

test("email goes out over HTTPS when there is a Brevo key", async () => {
    const calls = [];
    let status = 201;
    const brevo = http.createServer(async (req, res) => {
        let body = "";
        for await (const part of req) body += part;
        calls.push({ key: req.headers["api-key"], ...JSON.parse(body) });
        res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify({ message: "sender not valid" }));
    });
    await new Promise((resolve) => brevo.listen(0, "127.0.0.1", resolve));
    Object.assign(process.env, { BREVO_API_KEY: "key", EMAIL_FROM_ADDRESS: "coach@example.com", BREVO_API_URL: `http://127.0.0.1:${brevo.address().port}` });
    try {
        await sendEmail({ email: "client@example.com", subject: "Hello", message: "Text", html: "<p>Text</p>" });
        assert.equal(calls[0].key, "key");
        assert.equal(calls[0].sender.email, "coach@example.com");
        assert.deepEqual(calls[0].to, [{ email: "client@example.com" }]);
        assert.equal(calls[0].textContent, "Text");
        status = 400;
        await assert.rejects(sendEmail({ email: "client@example.com", subject: "Hello", message: "Text" }), /sender not valid/);
    } finally {
        process.env.BREVO_API_KEY = "";
        brevo.close();
    }
});

test("the coach is created from the settings, until a password is chosen", async () => {
    const settings = { COACH_EMAIL: "Coach@Example.com", COACH_NAME: "The Coach" };
    assert.equal(await CoachAccountService.createFromSettings({}), null);
    const first = await CoachAccountService.createFromSettings(settings);
    const second = await CoachAccountService.createFromSettings(settings);
    assert.notEqual(first, second);
    assert.equal(await User.countDocuments({ role: "Coach" }), 1);

    const token = new URL(second).searchParams.get("token");
    const reset = await request("POST", "/auth/reset-password", { body: { token, password: "Passw0rd!coach" } });
    assert.equal(reset.status, 200, reset.text);
    assert.equal(await CoachAccountService.createFromSettings(settings), null);
    assert.equal((await request("POST", "/auth/login", { body: { email: "coach@example.com", password: "Passw0rd!coach" } })).status, 200);
});
