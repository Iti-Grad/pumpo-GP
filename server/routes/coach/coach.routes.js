import express from "express";
import {
    getMyCustomers,
    getCustomerDetails,
    getCustomerLogs,
    submitAdherenceScore,
    getDashboardSummary,
    linkCustomer,
    getCustomerProgress,
    updateCustomerProfile,
    unlinkCustomer
} from "../../controllers/coach.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { checkCoachOwnership } from "../../middleware/ownership.middleware.js";

const router = express.Router();

// All coach routes require authentication and Coach role
router.use(verifyJWT);
router.use(authorizeRoles("Coach"));

router.get("/my-customers", getMyCustomers);
router.get("/dashboard-summary", getDashboardSummary);
router.post("/link-customer", linkCustomer);

// Resource-specific routes with ownership check
router.get("/customer-details/:id", checkCoachOwnership, getCustomerDetails);
router.get("/customer-logs/:id", checkCoachOwnership, getCustomerLogs);
router.get("/customer-progress/:id", checkCoachOwnership, getCustomerProgress);
router.patch("/customer-profile/:id", checkCoachOwnership, updateCustomerProfile);
router.delete("/unlink-customer/:id", checkCoachOwnership, unlinkCustomer);
router.post("/adherence-score", checkCoachOwnership, submitAdherenceScore);

export default router;
