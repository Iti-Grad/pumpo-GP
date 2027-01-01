import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createUser, PASSWORD, request, startTestServer, stopTestServer } from "./helpers/harness.js";
import { AuthService } from "../services/auth.service.js";
import { Session } from "../models/Session.model.js";
import { User } from "../models/User.model.js";

before(startTestServer);
after(stopTestServer);

const nextSecond = () => new Promise((resolve) => setTimeout(resolve, 1100));
const login = (user, password = PASSWORD) =>
    request("POST", "/auth/login", { body: { email: user.email, password } });
const refresh = (refreshToken) =>
    request("POST", "/auth/refresh-token", { headers: { Cookie: `refreshToken=${refreshToken}` }, body: {} });

describe("several devices", () => {
    test("logging in on a second device keeps the first one signed in", async () => {
        const { user } = await createUser();
        const phone = (await login(user)).body.data;
        const laptop = (await login(user)).body.data;
        assert.equal((await refresh(phone.refreshToken)).status, 200);
        assert.equal((await refresh(laptop.refreshToken)).status, 200);
    });

    test("logging out ends only this device, even without an access token", async () => {
        const { user } = await createUser();
        const phone = await AuthService.startSession(user);
        const laptop = await AuthService.startSession(user);
        const res = await request("POST", "/auth/logout", { headers: { Cookie: `refreshToken=${phone.refreshToken}` }, body: {} });
        assert.equal(res.status, 200);
        assert.equal((await refresh(phone.refreshToken)).status, 401);
        assert.equal((await refresh(laptop.refreshToken)).status, 200);
        assert.equal((await request("POST", "/auth/logout", { body: {} })).status, 200);
    });

    test("the login cookie outlives the browser window", async () => {
        const { user } = await createUser();
        const { refreshToken, refreshExpiresAt } = await AuthService.startSession(user);
        assert.ok(refreshExpiresAt - Date.now() > 6 * 24 * 60 * 60 * 1000);
        assert.equal((await Session.countDocuments({ tokenHash: refreshToken })), 0, "only a hash is stored");
    });
});

describe("refresh tokens", () => {
    test("two tabs refreshing at the same moment both stay signed in", async () => {
        const { user } = await createUser();
        const { refreshToken } = await AuthService.startSession(user);
        const results = await Promise.all([refresh(refreshToken), refresh(refreshToken)]);
        assert.deepEqual(results.map((r) => r.status), [200, 200]);
        const replacements = results.map((r) => r.body.data.refreshToken).filter(Boolean);
        assert.equal(replacements.length, 1);
        assert.equal((await refresh(replacements[0])).status, 200);
    });

    test("an old token used later ends the session", async () => {
        const { user } = await createUser();
        const { refreshToken } = await AuthService.startSession(user);
        const current = (await refresh(refreshToken)).body.data.refreshToken;
        await Session.updateOne({ userId: user._id }, { rotatedAt: new Date(Date.now() - 60_000) });
        assert.equal((await refresh(refreshToken)).status, 401);
        assert.equal((await refresh(current)).status, 401);
    });

    test("a restricted account cannot renew its login", async () => {
        const { user } = await createUser();
        const { refreshToken } = await AuthService.startSession(user);
        await User.updateOne({ _id: user._id }, { isRestricted: true });
        assert.equal((await refresh(refreshToken)).status, 403);
    });
});

describe("changing the password", () => {
    const change = (token, currentPassword, newPassword) =>
        request("POST", "/auth/change-password", { token, body: { currentPassword, newPassword } });

    test("signs out other devices and keeps this one", async () => {
        const { user } = await createUser();
        const here = await AuthService.startSession(user);
        const other = await AuthService.startSession(user);
        await nextSecond();

        const res = await change(here.accessToken, PASSWORD, "Better1!pass");
        assert.equal(res.status, 200);
        assert.equal((await request("GET", "/users/profile", { token: res.body.data.accessToken })).status, 200);
        assert.equal((await request("GET", "/users/profile", { token: other.accessToken })).status, 401);
        assert.equal((await refresh(other.refreshToken)).status, 401);
        assert.equal((await login(user)).status, 401);
        assert.equal((await login(user, "Better1!pass")).status, 200);
    });

    test("needs the current password and a valid new one", async () => {
        const { user, token } = await createUser();
        assert.equal((await change(token, "wrong", "Better1!pass")).status, 400);
        assert.equal((await change(token, PASSWORD, "short")).status, 400);
        assert.equal((await change(token, PASSWORD, PASSWORD)).status, 400);
        assert.equal((await change(undefined, PASSWORD, "Better1!pass")).status, 401);
        assert.equal((await login(user)).status, 200);
    });

    test("tells Google-only accounts how to set a password", async () => {
        const { token } = await createUser("Customer", { password: undefined, googleId: "google-pw" });
        const res = await change(token, "anything", "Better1!pass");
        assert.equal(res.status, 400);
        assert.match(res.body.message, /Google/);
    });
});

describe("email verification", () => {
    test("a new account logs in only after opening the emailed link", async (t) => {
        const printed = [];
        t.mock.method(console, "log", (line) => printed.push(String(line)));
        const lastLink = () => printed.join("\n").match(/verify-email\?token=\w+/g)?.at(-1).split("=")[1];
        const body = { fullName: "New Client", email: "new.client@example.com", username: "newclient", password: PASSWORD };
        assert.equal((await request("POST", "/auth/register", { body })).status, 201);
        const firstLink = lastLink();

        const blocked = await login(body);
        assert.equal(blocked.status, 403);
        assert.equal(blocked.body.errors[0].code, "EMAIL_NOT_VERIFIED");
        assert.equal((await login(body, "wrong-password")).status, 401, "a stranger learns nothing");

        assert.equal((await request("POST", "/auth/resend-verification", { body: { email: "New.Client@example.com" } })).status, 200);
        assert.notEqual(lastLink(), firstLink);
        assert.equal((await request("POST", "/auth/verify-email", { body: { token: firstLink } })).status, 400);
        assert.equal((await request("POST", "/auth/verify-email", { body: { token: lastLink() } })).status, 200);
        assert.equal((await login(body)).status, 200);
    });

    test("asking for a link never says whether the account exists", async (t) => {
        t.mock.method(console, "log", () => {});
        const { user } = await createUser();
        const known = await request("POST", "/auth/resend-verification", { body: { email: user.email } });
        const unknown = await request("POST", "/auth/resend-verification", { body: { email: "nobody@example.com" } });
        assert.equal(known.text, unknown.text);
    });
});
