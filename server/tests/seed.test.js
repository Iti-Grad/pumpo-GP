import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const seedFile = fileURLToPath(new URL("../seeders/seed.js", import.meta.url));
const run = (args, env) => spawnSync(process.execPath, [seedFile, ...args], {
    env: { ...process.env, ...env }, encoding: "utf8", timeout: 20_000,
});

test("the seed script refuses to run in production", () => {
    const res = run(["--append"], { NODE_ENV: "production", MONGODB_URI: "mongodb://127.0.0.1:9/pumpo" });
    assert.equal(res.status, 1);
    assert.match(res.stderr, /production/i);
});

test("the seed script refuses to wipe a database that is not on this computer", () => {
    const res = run([], { NODE_ENV: "development", MONGODB_URI: "mongodb://db.example.test:27017/pumpo" });
    assert.equal(res.status, 1);
    assert.match(res.stderr, /--force/);
});
