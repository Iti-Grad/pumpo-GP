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
    createPackage,
    updatePackage,
    getMyPackages,
    getCoachPackagesPublic
} from "../../controllers/coach.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { checkOwnership } from "../../middleware/permission.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

// All coach routes require authentication
router.use(verifyJWT);

// Public / client routes (accessible to Customers)
router.get("/packages/public/:coachId", validate(schemas.params.coachObjectId, "params"), getCoachPackagesPublic);

// Coach-only routes
router.use(authorizeRoles("Coach"));

router.get("/my-customers", validate(schemas.query.pagination, "query"), getMyCustomers);
router.get("/dashboard-summary", getDashboardSummary);
router.get("/recent-activity", getRecentActivity);
router.post("/link-customer", validate(schemas.coach.linkCustomer), linkCustomer);

// Package management (Coach-only)
router.post("/packages", validate(schemas.coach.createPackage), createPackage);
router.patch("/packages/:id", validate(schemas.params.objectId, "params"), validate(schemas.coach.updatePackage), updatePackage);
router.get("/packages", validate(schemas.query.pagination, "query"), getMyPackages);

// Resource-specific routes with ownership check
router.get("/customer-details/:id", validate(schemas.params.objectId, "params"), checkOwnership("User"), getCustomerDetails);
router.get("/customer-logs/:id", validate(schemas.params.objectId, "params"), checkOwnership("User"), getCustomerLogs);
router.get("/customer-progress/:id", validate(schemas.params.objectId, "params"), checkOwnership("User"), getCustomerProgress);
router.patch("/customer-profile/:id", validate(schemas.params.objectId, "params"), validate(schemas.coach.updateCustomerProfile), checkOwnership("User"), updateCustomerProfile);
router.delete("/unlink-customer/:id", validate(schemas.params.objectId, "params"), checkOwnership("User"), unlinkCustomer);
router.post("/adherence-score", validate(schemas.coach.submitAdherenceScore), checkOwnership("User"), submitAdherenceScore);

export default router;
