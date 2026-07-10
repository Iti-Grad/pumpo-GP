import { describe, it, expect, vi, beforeEach } from "vitest";

const sendMailMock = vi.fn();
vi.mock("nodemailer", () => ({
    default: {
        createTransport: vi.fn(() => ({ sendMail: sendMailMock })),
    },
}));

const nodemailer = (await import("nodemailer")).default;
const { sendEmail } = await import("../../../services/email.service.js");

describe("sendEmail", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        process.env.EMAIL_HOST = "smtp.test";
        process.env.EMAIL_PORT = "587";
        process.env.EMAIL_USER = "noreply@test.dev";
        process.env.EMAIL_PASS = "secret";
        process.env.EMAIL_FROM = "Pumpo";
    });

    it("creates a transport from env config and sends the message", async () => {
        sendMailMock.mockResolvedValue({ messageId: "msg-1" });

        const info = await sendEmail({
            email: "user@test.dev",
            subject: "Hello",
            message: "plain",
            html: "<b>rich</b>",
        });

        expect(info).toEqual({ messageId: "msg-1" });
        expect(nodemailer.createTransport).toHaveBeenCalledWith(
            expect.objectContaining({
                host: "smtp.test",
                auth: { user: "noreply@test.dev", pass: "secret" },
            })
        );
        expect(sendMailMock).toHaveBeenCalledWith({
            from: "Pumpo <noreply@test.dev>",
            to: "user@test.dev",
            subject: "Hello",
            text: "plain",
            html: "<b>rich</b>",
        });
    });

    it("propagates transport failures", async () => {
        sendMailMock.mockRejectedValue(new Error("smtp down"));
        await expect(sendEmail({ email: "u@t.dev" })).rejects.toThrow("smtp down");
    });
});
