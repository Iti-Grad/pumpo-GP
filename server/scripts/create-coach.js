/**
 * Creates the coach's account and prints a link for choosing the password.
 * Usage: npm run create-coach -- coach@example.com "Full Name"
 */
import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import { CoachAccountService } from "../services/coachAccount.service.js";

dotenv.config();

const [email, fullName] = process.argv.slice(2);
if (!email?.includes("@") || !fullName?.trim()) {
    console.error('Usage: npm run create-coach -- coach@example.com "Full Name"');
    process.exit(1);
}

try {
    await connectDB();
    const { link } = await CoachAccountService.create({ email, fullName });
    console.log("\nCoach account ready. Open this link within 1 hour to choose the password:");
    console.log(link);
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
