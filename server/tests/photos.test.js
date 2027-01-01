import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createClient, createUser, request, startTestServer, stopTestServer, uploadPhotos } from "./helpers/harness.js";
import { storage } from "./helpers/storage.js";
import { ProgressPhoto } from "../models/ProgressPhoto.model.js";

describe("private progress photos", () => {
    let coach, client, other;
    before(async () => {
        await startTestServer();
        coach = await createUser("Coach");
    });
    after(stopTestServer);
    beforeEach(async () => {
        storage.files.clear();
        storage.isBroken = false;
        storage.refuse = null;
        [client, other] = [await createClient(coach), await createClient(coach)];
    });

    test("the files are stored privately, and the client and coach get links that open them", async () => {
        const uploaded = await uploadPhotos(client);
        assert.equal(uploaded.status, 201, uploaded.text);
        assert.equal(storage.buckets.get("progress-photos").public, false);
        assert.equal(storage.files.size, 3);

        const saved = await ProgressPhoto.findOne({ userId: client.id }).lean();
        assert.ok(saved.frontImage.startsWith(`${client.id}/`), "the database holds a place, not an address");

        for (const reader of [client, coach]) {
            const { docs } = (await request("GET", `/progress?userId=${client.id}`, { token: reader.token })).body.data;
            const image = await fetch(docs[0].sideImage);
            assert.equal(image.status, 200);
            assert.equal(image.headers.get("content-type"), "image/jpeg");
            assert.equal(await image.text(), "side image");
            assert.equal((await fetch(docs[0].sideImage.split("?")[0])).status, 400, "the address without its key opens nothing");
        }
        const own = await request("GET", "/progress", { token: other.token });
        assert.equal(own.body.data.totalDocs, 0);
        assert.equal((await request("GET", `/progress/${saved._id}`, { token: other.token })).status, 403);
    });

    test("three real images are needed", async () => {
        assert.equal((await uploadPhotos(client, { back: null })).status, 400);
        assert.equal((await uploadPhotos(client, { back: new Blob(["<svg>"], { type: "image/svg+xml" }) })).status, 400);
        const tooLarge = await uploadPhotos(client, { front: new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], { type: "image/png" }) });
        assert.equal(tooLarge.status, 400);
        assert.match(tooLarge.body.message, /5 MB/);
        assert.equal((await request("POST", "/progress", { token: client.token, body: { frontImage: "https://x.test/a" } })).status, 400);
        assert.equal(storage.files.size, 0);
    });

    test("only active clients can add photos", async () => {
        assert.equal((await uploadPhotos(await createClient(coach, "expired"))).status, 403);
        assert.equal((await uploadPhotos(coach)).status, 403);
    });

    test("a failed upload leaves nothing behind", async () => {
        storage.refuse = /^POST .*back\.jpeg$/;
        assert.equal((await uploadPhotos(client)).status, 502);
        assert.equal(storage.files.size, 0);
        assert.equal(await ProgressPhoto.countDocuments({ userId: client.id }), 0);
    });

    test("deleting removes the files, and can be tried again when it fails", async () => {
        const { _id } = (await uploadPhotos(client)).body.data;
        storage.isBroken = true;
        assert.equal((await request("DELETE", `/progress/${_id}`, { token: client.token })).status, 502);
        assert.equal((await request("GET", "/progress", { token: client.token })).body.data.docs[0].frontImage, null, "the list still opens");
        storage.isBroken = false;
        assert.equal((await request("DELETE", `/progress/${_id}`, { token: client.token })).status, 200);
        assert.equal(storage.files.size, 0);
        assert.equal(await ProgressPhoto.countDocuments({ userId: client.id }), 0);
    });

    test("erasing a client erases their photos", async () => {
        const admin = await createUser("Admin");
        await uploadPhotos(client);
        await uploadPhotos(other);
        const res = await request("DELETE", `/admin/users/${client.id}`, { token: admin.token, body: { confirm: client.user.username } });
        assert.equal(res.status, 200, res.text);
        assert.equal(storage.files.size, 3, "only the other client's photos are left");
    });
});
