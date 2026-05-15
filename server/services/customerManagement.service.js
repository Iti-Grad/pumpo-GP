import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ActivityTracker } from "../utils/ActivityTracker.js";
import crypto from "crypto";

export class CustomerManagementService {
    /**
     * @description Fetch coach's customers with enhanced filtering and pagination
     */
    static async getMyCustomers(coachId, { search, status, planType, page = 1, limit = 10 }) {
        const query = { coachId, role: "Customer", isDeleted: false };

        if (search) {
            query.$text = { $search: search };
        }

        if (status) {
            query.status = status.toUpperCase();
        }

        if (planType) {
            query.planType = planType.toUpperCase();
        }

        return await User.paginate(query, {
            page,
            limit,
            select: "fullName email avatar status planType lastActivityAt performanceScore createdAt updatedAt",
            sort: { lastActivityAt: -1 }
        });
    }

    /**
     * @description Manually create a new customer account and link to coach
     */
    static async createCustomer(coachId, customerData) {
        const { email, fullName, planType, age, gender, goals } = customerData;

        const existingUser = await User.findOne({ email });
        if (existingUser) throw new ApiError(400, "User with this email already exists");

        // Generate a random temporary password
        const tempPassword = crypto.randomBytes(8).toString('hex');

        const customer = await User.create({
            email,
            fullName,
            username: email.split('@')[0] + Math.floor(Math.random() * 1000),
            password: tempPassword, // Will be hashed by pre-save hook
            role: "Customer",
            coachId,
            planType: planType || "FREE",
            status: "ACTIVE",
            age,
            gender,
            goals
        });

        await ActivityTracker.trackActivity(customer._id);

        // TODO: Send email with tempPassword
        
        return customer;
    }

    /**
     * @description Link an existing user to a coach via email
     */
    static async linkCustomer(coachId, email) {
        const customer = await User.findOne({ email, role: "Customer" });
        if (!customer) throw new ApiError(404, "Customer not found");

        if (customer.coachId) {
            if (customer.coachId.toString() === coachId.toString()) {
                throw new ApiError(400, "Customer is already linked to you");
            }
            throw new ApiError(400, "Customer is already linked to another coach");
        }

        customer.coachId = coachId;
        customer.status = "ACTIVE";
        await customer.save({ validateBeforeSave: false });
        
        await ActivityTracker.trackActivity(customer._id);
        
        return customer;
    }

    /**
     * @description Get detailed profile of a customer
     */
    static async getCustomerDetails(customerId, coachId) {
        const customer = await User.findOne({ _id: customerId, coachId }).select("-password -refreshToken");
        if (!customer) throw new ApiError(404, "Customer not found or not assigned to you");
        return customer;
    }

    /**
     * @description Remove customer from coach's roster (soft unlink)
     */
    static async unlinkCustomer(coachId, customerId) {
        const customer = await User.findOneAndUpdate(
            { _id: customerId, coachId },
            { 
                $unset: { coachId: 1 },
                $set: { status: "ARCHIVED" } 
            },
            { new: true }
        );

        if (!customer) throw new ApiError(404, "Customer not found or not assigned to you");
        return customer;
    }

    /**
     * @description Update a customer's fitness profile
     */
    static async updateCustomerProfile(customerId, coachId, updateData) {
        const customer = await User.findOneAndUpdate(
            { _id: customerId, coachId },
            { 
                $set: {
                    age: updateData.age,
                    weight: updateData.weight,
                    height: updateData.height,
                    gender: updateData.gender,
                    medicalConditions: updateData.medicalConditions,
                    goals: updateData.goals,
                    planType: updateData.planType,
                    status: updateData.status
                } 
            },
            { new: true, runValidators: true }
        ).select("-password -refreshToken");

        if (!customer) throw new ApiError(404, "Customer not found or not assigned to you");
        return customer;
    }
}
