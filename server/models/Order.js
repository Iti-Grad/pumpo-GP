import mongoose, { Schema } from "mongoose";

const orderSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: "User" },
    items: [{
        product: { type: Schema.Types.ObjectId, ref: "Product" },
        name: String,
        quantity: Number,
        price: Number
    }],
    totalPrice: Number,
    shipping: { type: Number, default: 0 },
    status: { type: String, default: "Pending" },
    isGuest: { type: Boolean, default: false },
    guestEmail: String
}, { timestamps: true });

export const Order = mongoose.model("Order", orderSchema);
