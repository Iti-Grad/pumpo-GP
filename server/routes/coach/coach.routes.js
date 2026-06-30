import express from "express";
import {
    getMyCustomers,
    getCustomerDetails,
    getCustomerLogs,
    submitAdherenceScore,
    getDashboardSummary,
    linkCustomer,
    getCustomerProgress,
    getRecentActivity,
    updateCustomerProfile,
    unlinkCustomer,
    getCoachPayments,
    getCoachLogs,
    updateLogStatus,
    getCoachProfile,
    updateCoachProfile,
} from "../../controllers/coach.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

// All coach routes require authentication and Coach role
router.use(verifyJWT);
router.use(authorizeRoles("Coach"));

router.get("/profile", getCoachProfile);
router.patch("/profile", updateCoachProfile);
router.get("/my-customers", getMyCustomers);
router.get("/dashboard-summary", getDashboardSummary);
router.get("/recent-activity", getRecentActivity);
router.get("/payments", getCoachPayments);
router.get("/logs", getCoachLogs);
router.patch("/logs/:type/:id/status", updateLogStatus);
router.post("/link-customer", validate(schemas.coach.linkCustomer), linkCustomer);

// Resource-specific routes with ownership check
router.get("/customer-details/:id", checkOwnership("User"), getCustomerDetails);
router.get("/customer-logs/:id", checkOwnership("User"), getCustomerLogs);
router.get("/customer-progress/:id", checkOwnership("User"), getCustomerProgress);
router.patch("/customer-profile/:id", validate(schemas.coach.updateCustomerProfile), checkOwnership("User"), updateCustomerProfile);
router.delete("/unlink-customer/:id", checkOwnership("User"), unlinkCustomer);
router.post("/adherence-score", validate(schemas.coach.submitAdherenceScore), checkOwnership("User"), submitAdherenceScore);

export default router;
