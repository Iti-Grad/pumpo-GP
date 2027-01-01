import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createClient, createUser, request, startTestServer, stopTestServer, subscribe } from "./helpers/harness.js";
import { SubscriptionService } from "../services/subscription.service.js";
import { Notification } from "../models/Notification.model.js";
import Payment from "../models/Payment.model.js";
import { Subscription } from "../models/Subscription.model.js";
import { User } from "../models/User.model.js";
import { toWhatsAppNumber } from "../utils/phone.js";

const DAY = 24 * 60 * 60 * 1000;
let coach, client, month;

before(async () => {
    await startTestServer();
    coach = await createUser("Coach", { profile: { phoneNumber: "0100 private" } });
    const created = await request("POST", "/coach/packages", { token: coach.token, body: { title: "Month", price: 600, durationDays: 30 } });
    assert.equal(created.status, 201, created.text);
    month = created.body.data;
});
after(stopTestServer);
beforeEach(async () => { client = await createClient(coach, "waiting"); });

let counter = 0;
const body = (changes) => ({
    packageId: month._id, amount: 600, paymentMethod: "instapay", reference: `ref ${++counter}`,
    requestId: `request-number-${counter}`, ...changes,
});
const post = (path, data, token = coach.token) => request("POST", path, { token, body: data });
const activate = (changes, who = client) => post(`/coach/clients/${who.id}/activate`, body(changes));
const daysLeft = async (who = client) => {
    const subscription = await Subscription.findOne({ customerId: who.id });
    return subscription && Math.round((subscription.endDate - Date.now()) / DAY);
};
const titles = async (who) => (await Notification.find({ recipientId: who.id }).sort("createdAt")).map((n) => n.title);

describe("activation by the coach", () => {
    test("it opens access, saves a copy of the package and tells the client", async () => {
        const log = () => request("POST", "/nutrition/logs", { token: client.token, body: { meals: [] } });
        assert.equal((await log()).status, 403);

        const res = await activate({ reference: " ab 12 " });
        assert.equal(res.status, 201, res.text);
        assert.equal(res.body.data.subscription.state, "active");
        assert.equal(res.body.data.subscription.packageTitle, "Month");
        assert.notEqual((await log()).status, 403);

        await request("PATCH", `/coach/packages/${month._id}`, { token: coach.token, body: { price: 900, title: "New month" } });
        const saved = await Payment.findById(res.body.data.payment._id);
        assert.deepEqual([saved.packageTitle, saved.amount, saved.reference, saved.currency], ["Month", 600, "AB12", "EGP"]);
        await request("PATCH", `/coach/packages/${month._id}`, { token: coach.token, body: { price: 600, title: "Month" } });
        assert.deepEqual(await titles(client), ["Subscription activated"]);
    });

    test("an early renewal adds its days after the current end; a late one starts today", async () => {
        await activate();
        await activate();
        assert.equal(await daysLeft(), 60);
        const [first, second] = await Payment.find({ userId: client.id }).sort("periodStart");
        assert.equal(first.periodEnd.getTime(), second.periodStart.getTime());

        const expired = await createClient(coach, "expired");
        await activate({ durationDays: 10 }, expired);
        assert.equal(await daysLeft(expired), 10);
        assert.deepEqual(await titles(expired), ["Subscription renewed"]);
    });

    test("the same request sent many times at once counts once", async () => {
        const data = body();
        const results = await Promise.all([1, 2, 3, 4, 5].map(() => post(`/coach/clients/${client.id}/activate`, data)));
        assert.deepEqual(results.map((r) => r.status).sort(), [200, 200, 200, 200, 201]);
        assert.equal(await Payment.countDocuments({ userId: client.id }), 1);
        assert.equal(await daysLeft(), 30);
        assert.equal((await titles(client)).length, 1);

        const other = await createClient(coach, "waiting");
        assert.equal((await post(`/coach/clients/${other.id}/activate`, data)).status, 409);
    });

    test("different renewals at the same moment both count, without overlapping", async () => {
        const results = await Promise.all([1, 2, 3].map(() => activate()));
        assert.deepEqual(results.map((r) => r.status), [201, 201, 201]);
        assert.equal(await daysLeft(), 90);
        const periods = await Payment.find({ userId: client.id }).sort("periodStart");
        assert.equal(periods[0].periodEnd.getTime(), periods[1].periodStart.getTime());
        assert.equal(periods[1].periodEnd.getTime(), periods[2].periodStart.getTime());
    });

    test("one receipt pays once, and a refused one changes nothing", async () => {
        await activate({ reference: "R-77" });
        const other = await createClient(coach, "waiting");
        const refused = await activate({ reference: "r - 77" }, other);
        assert.equal(refused.status, 409);
        assert.match(refused.text, /RECEIPT_USED/);
        assert.equal(await daysLeft(other), null);
        assert.equal((await activate({ reference: "R-77", paymentMethod: "cash" }, other)).status, 201);
        assert.equal((await activate({ reference: "" }, other)).status, 201);
        assert.equal((await activate({ reference: "" }, other)).status, 201);
    });

    test("a free period needs no method, a paid one does", async () => {
        const free = await activate({ amount: 0, paymentMethod: undefined });
        assert.equal(free.status, 201, free.text);
        assert.equal(free.body.data.payment.paymentMethod, "free");
        assert.equal((await activate({ paymentMethod: undefined })).status, 400);
        assert.equal((await activate({ amount: -1 })).status, 400);
        assert.equal((await activate({ durationDays: 0 })).status, 400);
        assert.equal((await activate({ packageId: client.id })).status, 404);
        assert.equal((await activate({}, coach)).status, 404);
    });
});

describe("corrections", () => {
    test("voiding the only payment puts the client back to waiting and frees the receipt", async () => {
        const { body: { data } } = await activate({ reference: "WRONG-CLIENT" });
        const path = `/coach/payments/${data.payment._id}/void`;
        assert.equal((await post(path, {})).status, 400);
        const voided = await post(path, { reason: "Wrong client" });
        assert.equal(voided.status, 200, voided.text);
        assert.equal(voided.body.data.subscription.state, "waiting");
        assert.equal((await post(path, { reason: "Again please" })).status, 409);
        const saved = await Payment.findById(data.payment._id);
        assert.deepEqual([saved.status, saved.voidReason, saved.voidedBy.toString()], ["voided", "Wrong client", coach.id]);
        assert.equal((await activate({ reference: "WRONG-CLIENT" })).status, 201);
    });

    test("voiding one of several takes back only its own unused days", async () => {
        const ids = [];
        for (const durationDays of [30, 10, 20]) ids.push((await activate({ durationDays })).body.data.payment._id);
        assert.equal(await daysLeft(), 60);

        await post(`/coach/payments/${ids[1]}/void`, { reason: "Not received" });
        assert.equal(await daysLeft(), 50);

        // 12 of the first 30 days are used: only 18 are taken back, and the 20 later days stay whole
        const used = 12 * DAY;
        await Payment.collection.updateMany({ userId: client.user._id }, [
            { $set: { periodStart: { $subtract: ["$periodStart", used] }, periodEnd: { $subtract: ["$periodEnd", used] } } }]);
        await Subscription.collection.updateOne({ customerId: client.user._id }, [{ $set: { endDate: { $subtract: ["$endDate", used] } } }]);
        assert.equal(await daysLeft(), 38);
        await post(`/coach/payments/${ids[0]}/void`, { reason: "Not received" });
        assert.equal(await daysLeft(), 20);
        const last = await Payment.findById(ids[2]);
        assert.ok(Math.abs(last.periodStart - Date.now()) < 60_000);
        assert.equal(last.periodEnd - last.periodStart, 20 * DAY);
    });

    test("ending keeps the history, and a later void does not touch a new subscription", async () => {
        const first = (await activate()).body.data.payment._id;
        await activate();
        const end = () => post(`/coach/clients/${client.id}/end-subscription`, {});
        const ended = await end();
        assert.equal(ended.status, 200, ended.text);
        assert.equal(ended.body.data.subscription.state, "expired");
        assert.equal((await end()).status, 409);
        assert.equal(await SubscriptionService.sendReminders(), 0);

        await activate();
        assert.equal(await daysLeft(), 30);
        await post(`/coach/payments/${first}/void`, { reason: "Refunded in cash" });
        assert.equal(await daysLeft(), 30);
    });
});

describe("who sees what", () => {
    test("only the coach can activate, end, void and list payments", async () => {
        const { body: { data } } = await activate();
        for (const [method, path] of [
            ["POST", `/coach/clients/${client.id}/activate`], ["POST", `/coach/clients/${client.id}/end-subscription`],
            ["POST", `/coach/payments/${data.payment._id}/void`], ["GET", "/coach/payments"], ["GET", "/coach/packages"],
        ]) {
            assert.equal((await request(method, path, { token: client.token, ...(method === "POST" && { body: body() }) })).status, 403, path);
            assert.equal((await request(method, path, method === "POST" ? { body: body() } : {})).status, 401, path);
        }
    });

    test("a client sees only their own payments, without the coach's notes", async () => {
        const { body: { data } } = await activate({ note: "secret note" });
        const id = data.payment._id;
        const mine = await request("GET", "/payments/my-payments", { token: client.token });
        assert.equal(mine.body.data.total, 1);
        assert.equal(mine.body.data.totals.received, 600);
        const details = await request("GET", `/payments/my-payments/${id}`, { token: client.token });
        assert.equal(details.status, 200);
        assert.doesNotMatch(mine.text + details.text, /secret note|requestId|confirmedBy/);
        const other = await createClient(coach, "active");
        assert.equal((await request("GET", `/payments/my-payments/${id}`, { token: other.token })).status, 404);

        const list = await request("GET", `/coach/payments?clientId=${client.id}`, { token: coach.token });
        assert.equal(list.body.data.docs[0].note, "secret note");
    });

    test("totals leave out voided payments and do not depend on the filter", async () => {
        await activate();
        const wrong = (await activate({ amount: 50 })).body.data.payment._id;
        await post(`/coach/payments/${wrong}/void`, { reason: "Mistake" });
        const list = (status) => request("GET", `/coach/payments?clientId=${client.id}&status=${status}`, { token: coach.token });
        const voided = (await list("voided")).body.data;
        assert.equal(voided.docs.length, 1);
        assert.deepEqual(voided.totals, { received: 600, receivedThisMonth: 600, payments: 1 });
        assert.equal((await list("pending")).status, 400);
    });

    test("everyone sees active packages; the WhatsApp number needs a login", async () => {
        const save = (whatsappNumber) => request("PATCH", "/coach/profile", { token: coach.token, body: { whatsappNumber } });
        assert.equal((await save("12")).status, 400);
        assert.equal((await save("0101 234 5678")).status, 200);
        const hidden = await request("POST", "/coach/packages", { token: coach.token, body: { title: "Old one", price: 1, durationDays: 1 } });
        await request("PATCH", `/coach/packages/${hidden.body.data._id}`, { token: coach.token, body: { isActive: false } });

        const visitor = (await request("GET", "/packages")).body.data;
        assert.deepEqual(visitor.packages.map((p) => p.title), ["Month"]);
        assert.deepEqual([visitor.currency, visitor.whatsappNumber], ["EGP", null]);
        const member = await request("GET", "/packages", { token: client.token });
        assert.equal(member.body.data.whatsappNumber, "201012345678");
        for (const path of [`/users/coaches/${coach.id}`, "/users/coaches"]) {
            assert.doesNotMatch((await request("GET", path)).text, /201012345678|0100 private/, path);
        }
    });

    test("phone numbers become WhatsApp numbers", () => {
        for (const [input, expected] of [
            ["01012345678", "201012345678"], ["+20 101 234 5678", "201012345678"], ["00966501234567", "966501234567"],
            ["٠١٠١٢٣٤٥٦٧٨", "201012345678"], ["12345", null], ["", null], [undefined, null], ["abc", null],
        ]) assert.equal(toWhatsAppNumber(input), expected, String(input));
    });
});

describe("reminders", () => {
    const due = async (daysFromNow, overrides) => {
        await Subscription.deleteMany({});
        await Notification.deleteMany({});
        return subscribe(client, daysFromNow, overrides);
    };

    test("the client is told 7 days and 1 day before, and both sides at the end, once each", async () => {
        await due(8);
        assert.equal(await SubscriptionService.sendReminders(), 0);
        for (const [days, total] of [[6, 1], [0.5, 2], [-1, 3]]) {
            await subscribe(client, days);
            assert.equal(await SubscriptionService.sendReminders(), 1);
            assert.equal(await SubscriptionService.sendReminders(), 0);
            assert.equal((await titles(client)).length, total);
        }
        assert.deepEqual(await titles(coach), ["Subscription ended"]);
    });

    test("a renewal starts the reminders again, and a short one is not reminded at once", async () => {
        await due(-1);
        await SubscriptionService.sendReminders();
        await activate({ durationDays: 5 });
        assert.equal(await SubscriptionService.sendReminders(), 0);
        await activate({ durationDays: 30 });
        assert.equal((await Subscription.findOne({ customerId: client.id })).lastReminder, null);
    });

    test("a blocked client is told only after being unblocked", async () => {
        await due(-1);
        await User.updateOne({ _id: client.id }, { isRestricted: true });
        assert.equal(await SubscriptionService.sendReminders(), 0);
        await User.updateOne({ _id: client.id }, { isRestricted: false });
        assert.equal(await SubscriptionService.sendReminders(), 1);
    });
});
