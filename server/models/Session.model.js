import mongoose, { Schema } from "mongoose";

/**
 * One signed-in device. Only hashes of the refresh tokens are stored, so a leaked
 * database cannot be used to sign in.
 */
const sessionSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
        tokenHash: { type: String, required: true },
        // The token replaced last, still accepted for a few seconds (see AuthService.refreshAccessToken)
        previousTokenHash: { type: String },
        rotatedAt: { type: Date },
        expiresAt: { type: Date, required: true }
    },
    { timestamps: true }
);

// MongoDB removes expired sessions by itself
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Session = mongoose.model("Session", sessionSchema);
