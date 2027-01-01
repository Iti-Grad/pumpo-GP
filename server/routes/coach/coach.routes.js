import express from "express";
import {
    getMyCustomers,
    getClientCounts,
    setClientBlocked,
    getCustomerDetails,
    getCustomerLogs,
    submitAdherenceScore,
    getDashboardSummary,
    getCustomerProgress,
    getRecentActivity,
    updateCustomerProfile,
    createPackage,
    updatePackage,
    getMyPackages,
    getCoachPackagesPublic,
    getCoachPayments,
    getCoachPaymentById,
    getCoachLogs,
    updateLogStatus,
    getCoachProfile,
    updateCoachProfile,
} from "../../controllers/coach.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { checkCoachCustomerAccess } from "../../middleware/permission.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

// All coach routes require authentication
router.use(verifyJWT);

// Public / client routes (accessible to Customers)
router.get("/packages/public/:coachId", validate(schemas.params.coachObjectId, "params"), getCoachPackagesPublic);

// Coach-only routes
router.use(authorizeRoles("Coach"));

router.get("/my-customers", validate(schemas.query.clients, "query"), getMyCustomers);
router.get("/client-counts", getClientCounts);
router.patch("/clients/:id/block", validate(schemas.params.objectId, "params"), validate(schemas.coach.blockClient), setClientBlocked);
router.get("/dashboard-summary", getDashboardSummary);
router.get("/recent-activity", getRecentActivity);

// Package management (Coach-only)
router.post("/packages", validate(schemas.coach.createPackage), createPackage);
router.patch("/packages/:id", validate(schemas.params.objectId, "params"), validate(schemas.coach.updatePackage), updatePackage);
router.get("/packages", validate(schemas.query.pagination, "query"), getMyPackages);

// Payment management (Coach-only)
router.get("/payments", validate(schemas.query.payments, "query"), getCoachPayments);
router.get("/payments/:id", validate(schemas.params.objectId, "params"), getCoachPaymentById);
router.get("/profile", getCoachProfile);
router.patch("/profile", updateCoachProfile);
router.get("/logs", getCoachLogs);
router.patch("/logs/:type/:id/status", updateLogStatus);

// Routes about one client
router.get("/customer-details/:id", validate(schemas.params.objectId, "params"), checkCoachCustomerAccess("id"), getCustomerDetails);
router.get("/customer-logs/:id", validate(schemas.params.objectId, "params"), checkCoachCustomerAccess("id"), getCustomerLogs);
router.get("/customer-progress/:id", validate(schemas.params.objectId, "params"), checkCoachCustomerAccess("id"), getCustomerProgress);
router.patch("/customer-profile/:id", validate(schemas.params.objectId, "params"), validate(schemas.coach.updateCustomerProfile), checkCoachCustomerAccess("id"), updateCustomerProfile);
router.post("/adherence-score", validate(schemas.coach.submitAdherenceScore), submitAdherenceScore);

export default router;
