import express from "express";
import {
    getMyCustomers,
    getDashboardSummary,
    getRecentActivity,
    exportCustomers,
    createCustomer,
    linkCustomer,
    getCustomerSummary,
    getCustomerLogs,
    getCustomerProgress,
    updateCustomerProfile,
    getCustomerDetails,
    submitAdherenceScore,
    unlinkCustomer
} from "../../controllers/coach.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { 
    createCustomerSchema, 
    linkCustomerSchema, 
    submitAdherenceSchema 
} from "../../validations/coach.validation.js";

const router = express.Router();

// All coach routes require authentication and Coach role
router.use(verifyJWT);
router.use(authorizeRoles("Coach"));

router.get("/my-customers", getMyCustomers);
router.get("/dashboard-summary", getDashboardSummary);
router.get("/recent-activity", getRecentActivity);
router.get("/export-customers", exportCustomers);
router.post("/link-customer", validate(linkCustomerSchema), linkCustomer);
router.post("/create-customer", validate(createCustomerSchema), createCustomer);

// Resource-specific routes with ownership check
router.get("/customers/:id/summary", checkOwnership("User"), getCustomerSummary);
router.get("/customer-details/:id", checkOwnership("User"), getCustomerDetails);
router.get("/customer-logs/:id", checkOwnership("User"), getCustomerLogs);
router.get("/customer-progress/:id", checkOwnership("User"), getCustomerProgress);
router.patch("/customer-profile/:id", checkOwnership("User"), updateCustomerProfile);
router.post("/adherence-score", validate(submitAdherenceSchema), checkOwnership("User"), submitAdherenceScore);
router.delete("/unlink-customer/:id", checkOwnership("User"), unlinkCustomer);

export default router;
