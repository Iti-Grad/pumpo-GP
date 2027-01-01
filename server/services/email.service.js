import nodemailer from "nodemailer";

const sendEmail = async (options) => {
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
