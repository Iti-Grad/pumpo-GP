import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/User.model.js";
import Payment from "../models/Payment.model.js";


/**
 * @description Get Admin Dashboard Summary
 * @route GET /api/v1/admin/summary
 */
const getAdminSummary = asyncHandler(async (req, res) => {
    const [
        totalUsers,
        totalCoaches,
        totalCustomers,
        totalRevenue,
        recentPayments,
        recentUsers
    ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: "Coach" }),
        User.countDocuments({ role: "Customer" }),
        Payment.aggregate([
            { $match: { status: "completed" } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]),
        Payment.find().sort({ createdAt: -1 }).limit(5).populate("userId", "fullName email"),
        User.find().sort({ createdAt: -1 }).limit(5).select("fullName email role createdAt")
    ]);

    return res.status(200).json(
        new ApiResponse(200, {
            stats: {
                totalUsers,
                totalCoaches,
                totalCustomers,
                totalRevenue: totalRevenue[0]?.total || 0,
            },
            recentActivity: {
                payments: recentPayments,
                users: recentUsers
            }
        }, "Admin summary retrieved successfully")
    );
});

/**
 * @description Get All Payments (Admin View)
 * @route GET /api/v1/admin/payments
 */
const getAllPayments = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, status } = req.query;
    const filter = status ? { status } : {};

    const payments = await Payment.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("userId", "fullName email")
        .populate("coachId", "fullName email");

    const total = await Payment.countDocuments(filter);

    return res.status(200).json(
        new ApiResponse(200, {
            payments,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                pages: Math.ceil(total / limit)
            }
        }, "All payments retrieved")
    );
});

export {
    getAdminSummary,
    getAllPayments
};
