import nodemailer from "nodemailer";

/** Sends over HTTPS, because free hosting often blocks the usual email ports. */
const sendWithBrevo = async ({ email, subject, message, html }) => {
    const res = await fetch(process.env.BREVO_API_URL || "https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
            sender: { name: process.env.EMAIL_FROM || "PUMPO", email: process.env.EMAIL_FROM_ADDRESS },
            to: [{ email }],
            subject,
            textContent: message,
            ...(html && { htmlContent: html }),
        }),
        signal: AbortSignal.timeout(15_000),
    });
    const answer = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Brevo refused the email (${res.status}): ${answer.message || "no reason given"}`);
    return answer;
};

const sendEmail = async (options) => {
    if (process.env.BREVO_API_KEY) return sendWithBrevo(options);

    // Without an email account, developers can still open the links from the terminal
    if (!process.env.EMAIL_USER && process.env.NODE_ENV !== "production") {
        console.log(`[Email not configured] To: ${options.email} | ${options.subject}\n${options.message}`);
        return null;
    }

    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const mailOptions = {
        from: `${process.env.EMAIL_FROM} <${process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent with message ID: %s", info.messageId);
    return info;
};

export { sendEmail };
