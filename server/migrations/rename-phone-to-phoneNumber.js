import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const migrate = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        const result = await mongoose.connection.db
            .collection("profiles")
            .updateMany({}, { $rename: { phone: "phoneNumber" } });

        console.log(`Migration complete: ${result.modifiedCount} profile(s) updated`);
    } catch (err) {
        console.error("Migration failed:", err.message);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
};

migrate();
