import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { User } from "../models/User.model.js";

/**
 * @description Middleware to ensure the logged-in coach owns the customer resource
 */
export const checkCoachOwnership = asyncHandler(async (req, res, next) => {
    const customerId = req.params.id || req.body.userId || req.query.userId;

    if (!customerId) {
        throw new ApiError(400, "Customer ID is required for ownership check");
    }

    const customer = await User.findOne({ _id: customerId, coachId: req.user._id });

    if (!customer) {
        throw new ApiError(403, "You do not have permission to access this customer's data");
    }

    // Attach customer to request for later use if needed
    req.customer = customer;
    next();
});
