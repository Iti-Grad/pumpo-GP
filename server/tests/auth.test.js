import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createUser, PASSWORD, request, startTestServer, stopTestServer } from "./helpers/harness.js";
import { User } from "../models/User.model.js";
import { AuthService } from "../services/auth.service.js";

before(startTestServer);
after(stopTestServer);

const SECRET_FIELDS = ["password", "refreshToken", "emailVerificationToken", "passwordResetToken"];

const assertNoSecrets = (value, path = "data") => {
    if (!value || typeof value !== "object") return;
    for (const [key, child] of Object.entries(value)) {
        assert.ok(!SECRET_FIELDS.includes(key), `${path}.${key} must not be returned`);
        assertNoSecrets(child, `${path}.${key}`);
    }
};

const googleProfile = (email, id = "google-1") => ({
    id,
    displayName: "Real Owner",
    emails: [{ value: email }],
    photos: [],
});

describe("registration and login", () => {
    test("public registration can only create a customer", async () => {
        const res = await request("POST", "/auth/register", {
            body: { fullName: "Sneaky User", email: "sneaky@example.com", username: "sneaky", password: PASSWORD, role: "Admin" },
        });
        assert.equal(res.status, 201);
        assert.equal((await User.findOne({ username: "sneaky" })).role, "Customer");
    });

    test("correct password logs in, wrong password does not", async () => {
        const { user } = await createUser();
        const ok = await request("POST", "/auth/login", { body: { email: user.email, password: PASSWORD } });
        assert.equal(ok.status, 200);
        assert.ok(ok.body.data.accessToken);
        const bad = await request("POST", "/auth/login", { body: { email: user.email, password: "wrong-password" } });
        assert.equal(bad.status, 401);
    });

    test("refresh token returns a new access token", async () => {
        const { user } = await createUser();
        const login = await request("POST", "/auth/login", { body: { email: user.email, password: PASSWORD } });
        const res = await request("POST", "/auth/refresh-token", {
            headers: { Cookie: `refreshToken=${login.body.data.refreshToken}` },
            body: {},
        });
        assert.equal(res.status, 200);
        assert.ok(res.body.data.accessToken);
    });

    test("password login on a Google-only account is refused, not a server error", async () => {
        const { user } = await createUser("Customer", { password: undefined, googleId: "google-only" });
        const res = await request("POST", "/auth/login", { body: { email: user.email, password: PASSWORD } });
        assert.equal(res.status, 401);
    });

    test("a request without a token is refused", async () => {
        assert.equal((await request("GET", "/users/profile")).status, 401);
    });
});

describe("private account fields", () => {
    test("profile responses never contain secrets", async () => {
        const { user, token } = await createUser("Customer", { emailVerificationToken: "secret-hash" });
        await request("POST", "/auth/login", { body: { email: user.email, password: PASSWORD } });
        const responses = [
            await request("PATCH", "/users/update-profile", { token, body: { fullName: "New Name" } }),
            await request("GET", "/users/profile", { token }),
            await request("GET", "/auth/current-user", { token }),
        ];
        for (const res of responses) {
            assert.equal(res.status, 200);
            const data = { ...res.body.data };
            delete data.accessToken;
            assertNoSecrets(data);
        }
        assert.equal(responses[0].body.data.profile.fullName, "New Name");
    });

    test("the public coach page does not reveal the coach's email", async () => {
        const coach = await createUser("Coach");
        const res = await request("GET", `/users/coaches/${coach.id}`);
        assert.equal(res.status, 200);
        assert.ok(!res.text.includes(coach.user.email));
    });
});

describe("Google sign-in", () => {
    test("takes an unverified account away from whoever registered it", async () => {
        const email = "victim@example.com";
        const attacker = await createUser("Customer", { email, isEmailVerified: false });
        const oldLogin = await request("POST", "/auth/login", { body: { email, password: PASSWORD } });
        // Tokens carry whole seconds, so make sure the sign-in happens in a later one
        await new Promise((resolve) => setTimeout(resolve, 1100));

        const owner = await AuthService.findOrCreateGoogleUser(googleProfile(email, "google-victim"));
        assert.equal(owner._id.toString(), attacker.id);

        const password = await request("POST", "/auth/login", { body: { email, password: PASSWORD } });
        assert.equal(password.status, 401, "the old password must stop working");
        if (oldLogin.body.data?.accessToken) {
            const access = await request("GET", "/users/profile", { token: oldLogin.body.data.accessToken });
            assert.equal(access.status, 401, "the old access token must stop working");
            const refresh = await request("POST", "/auth/refresh-token", {
                headers: { Cookie: `refreshToken=${oldLogin.body.data.refreshToken}` }, body: {},
            });
            assert.equal(refresh.status, 401, "the old refresh token must stop working");
        }
        const fresh = await AuthService.generateAccessAndRefreshTokens(owner._id);
        assert.equal((await request("GET", "/users/profile", { token: fresh.accessToken })).status, 200);
        assert.equal((await User.findById(owner._id)).isEmailVerified, true);
    });

    test("keeps the password of an account that was already verified", async () => {
        const { user, token } = await createUser();
        await AuthService.findOrCreateGoogleUser(googleProfile(user.email, "google-verified"));
        const res = await request("POST", "/auth/login", { body: { email: user.email, password: PASSWORD } });
        assert.equal(res.status, 200);
        assert.equal((await request("GET", "/users/profile", { token })).status, 200);
    });

    test("creates a new account for a new email", async () => {
        const user = await AuthService.findOrCreateGoogleUser(googleProfile("brand-new@example.com", "google-new"));
        assert.equal(user.role, "Customer");
        assert.equal(user.isEmailVerified, true);
    });

    test("refuses a Google account whose email Google has not verified", async () => {
        const profile = { ...googleProfile("unverified@example.com", "google-unverified"), _json: { email_verified: false } };
        await assert.rejects(AuthService.findOrCreateGoogleUser(profile), /verified/);
    });
});

describe("password reset", () => {
    test("changes the password and ends existing sessions", async () => {
        const { user } = await createUser();
        const login = await request("POST", "/auth/login", { body: { email: user.email, password: PASSWORD } });
        await new Promise((resolve) => setTimeout(resolve, 1100));

        const crypto = await import("node:crypto");
        await User.updateOne({ _id: user._id }, {
            passwordResetToken: crypto.createHash("sha256").update("reset-me").digest("hex"),
            passwordResetExpiry: new Date(Date.now() + 60_000),
        });
        const reset = await request("POST", "/auth/reset-password", { body: { token: "reset-me", password: "Another1!pass" } });
        assert.equal(reset.status, 200);

        assert.equal((await request("GET", "/users/profile", { token: login.body.data.accessToken })).status, 401);
        const refresh = await request("POST", "/auth/refresh-token", {
            headers: { Cookie: `refreshToken=${login.body.data.refreshToken}` }, body: {},
        });
        assert.equal(refresh.status, 401);
        assert.equal((await request("POST", "/auth/login", { body: { email: user.email, password: "Another1!pass" } })).status, 200);
        const reuse = await request("POST", "/auth/reset-password", { body: { token: "reset-me", password: "Third1!pass" } });
        assert.equal(reuse.status, 400, "a reset link works once");
    });
});
