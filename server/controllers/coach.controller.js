import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { AnalyticsService } from "../services/analytics.service.js";
import { CustomerManagementService } from "../services/customerManagement.service.js";
import { CustomerLogService } from "../services/customerLog.service.js";
import { ExportService } from "../services/export.service.js";

/**
 * @description Fetch all customers linked to the logged-in coach
 * @route GET /api/v1/coach/my-customers
 */
const getMyCustomers = asyncHandler(async (req, res) => {
    const { search, status, planType, page, limit } = req.query;
    const result = await CustomerManagementService.getMyCustomers(req.user._id, { search, status, planType, page, limit });

    return res.status(200).json(
        new ApiResponse(200, result, "Customers fetched successfully")
    );
});

/**
 * @description Get high-level stats for the coach dashboard
 * @route GET /api/v1/coach/dashboard-summary
 */
const getDashboardSummary = asyncHandler(async (req, res) => {
    const summary = await AnalyticsService.getCoachDashboardStats(req.user._id);

    return res.status(200).json(
        new ApiResponse(200, summary, "Dashboard stats fetched successfully")
    );
});

/**
 * @description Fetch a unified feed of recent actions across all customers
 * @route GET /api/v1/coach/recent-activity
 */
const getRecentActivity = asyncHandler(async (req, res) => {
    const activity = await AnalyticsService.getRecentActivity(req.user._id);

    return res.status(200).json(
        new ApiResponse(200, activity, "Recent activity fetched successfully")
    );
});

/**
 * @description Export customer list to CSV
 * @route GET /api/v1/coach/export-customers
 */
const exportCustomers = asyncHandler(async (req, res) => {
    const csv = await ExportService.exportCustomersToCSV(req.user._id);
    
    res.header('Content-Type', 'text/csv');
    res.attachment('customers.csv');
    return res.send(csv);
});

/**
 * @description Manually create a new customer
 * @route POST /api/v1/coach/create-customer
 */
const createCustomer = asyncHandler(async (req, res) => {
    const customer = await CustomerManagementService.createCustomer(req.user._id, req.body);

    return res.status(201).json(
        new ApiResponse(201, customer, "Customer account created successfully")
    );
});

/**
 * @description Get summary of a specific customer
 * @route GET /api/v1/coach/customers/:id/summary
 */
const getCustomerSummary = asyncHandler(async (req, res) => {
    const summary = await CustomerLogService.getCustomerSummary(req.params.id, req.user._id);

    return res.status(200).json(
        new ApiResponse(200, summary, "Customer summary fetched successfully")
    );
});

/**
 * @description Fetch logs for a specific customer
 * @route GET /api/v1/coach/customer-logs/:id
 */
const getCustomerLogs = asyncHandler(async (req, res) => {
    const { type, page, limit } = req.query;
    const logs = await CustomerLogService.getCustomerLogs(req.params.id, { type, page, limit });

    return res.status(200).json(
        new ApiResponse(200, logs, "Customer logs fetched successfully")
    );
});

/**
 * @description Submit adherence score
 * @route POST /api/v1/coach/adherence-score
 */
const submitAdherenceScore = asyncHandler(async (req, res) => {
    const score = await CustomerLogService.submitAdherenceScore(req.user._id, req.body);

    return res.status(201).json(
        new ApiResponse(201, score, "Adherence score submitted successfully")
    );
});

/**
 * @description Link an existing customer via email
 * @route POST /api/v1/coach/link-customer
 */
const linkCustomer = asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email) throw new ApiError(400, "Email is required");

    const customer = await CustomerManagementService.linkCustomer(req.user._id, email);

    return res.status(200).json(
        new ApiResponse(200, customer, "Customer linked successfully")
    );
});

/**
 * @description Unlink a customer
 * @route DELETE /api/v1/coach/unlink-customer/:id
 */
const unlinkCustomer = asyncHandler(async (req, res) => {
    await CustomerManagementService.unlinkCustomer(req.user._id, req.params.id);

    return res.status(200).json(
        new ApiResponse(200, {}, "Customer unlinked successfully")
    );
});

/**
 * @description Specialized analytics route for customer progress
 * @route GET /api/v1/coach/customer-progress/:id
 */
const getCustomerProgress = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { period } = req.query;
    const progress = await AnalyticsService.getCustomerProgress(id, period);

    return res.status(200).json(
        new ApiResponse(200, progress, "Customer progress analytics fetched successfully")
    );
});

/**
 * @description Update a customer's fitness profile
 * @route PATCH /api/v1/coach/customer-profile/:id
 */
const updateCustomerProfile = asyncHandler(async (req, res) => {
    const customer = await CustomerManagementService.updateCustomerProfile(req.params.id, req.user._id, req.body);

    return res.status(200).json(
        new ApiResponse(200, customer, "Customer profile updated successfully")
    );
});

/**
 * @description Get full profile data for a specific customer (Alias for compatibility)
 * @route GET /api/v1/coach/customer-details/:id
 */
const getCustomerDetails = asyncHandler(async (req, res) => {
    const customer = await CustomerManagementService.getCustomerDetails(req.params.id, req.user._id);

    return res.status(200).json(
        new ApiResponse(200, customer, "Customer details fetched successfully")
    );
});

export {
    getMyCustomers,
    getDashboardSummary,
    getRecentActivity,
    exportCustomers,
    createCustomer,
    getCustomerSummary,
    getCustomerLogs,
    getCustomerProgress,
    updateCustomerProfile,
    getCustomerDetails,
    submitAdherenceScore,
    linkCustomer,
    unlinkCustomer
};
