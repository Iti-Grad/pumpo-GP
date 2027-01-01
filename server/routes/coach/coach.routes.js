import express from "express";
import {
    getMyCustomers,
    getClientCounts,
    setClientBlocked,
    setTestClient,
    deleteClient,
    getCustomerDetails,
    getCustomerLogs,
    submitAdherenceScore,
    getDashboardSummary,
    getCustomerProgress,
    getRecentActivity,
    updateCustomerProfile,
    getCoachLogs,
    updateLogStatus,
    getCoachProfile,
    updateCoachProfile,
} from "../../controllers/coach.controller.js";
import {
    activateSubscription,
    endSubscription,
    getCoachPayments,
    getCoachPaymentById,
    voidPayment,
    getPackages,
    createPackage,
    updatePackage,
} from "../../controllers/payment.controller.js";
import { addStarterExercises, createExercise, getExercises, updateExercise } from "../../controllers/exercise.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";
import { checkCoachCustomerAccess } from "../../middleware/permission.middleware.js";
import { validate } from "../../middleware/validation.middleware.js";
import { schemas } from "../../validations/validation.schema.js";

const router = express.Router();

// Everything here is for the coach only
router.use(verifyJWT, authorizeRoles("Coach"));

router.get("/my-customers", validate(schemas.query.clients, "query"), getMyCustomers);
router.get("/client-counts", getClientCounts);
router.patch("/clients/:id/block", validate(schemas.params.objectId, "params"), validate(schemas.coach.blockClient), setClientBlocked);
router.patch("/clients/:id/test-client", validate(schemas.params.objectId, "params"), validate(schemas.coach.testClient), setTestClient);
router.delete("/clients/:id", validate(schemas.params.objectId, "params"), validate(schemas.coach.eraseClient), deleteClient);
router.post("/clients/:id/activate", validate(schemas.params.objectId, "params"), validate(schemas.coach.activateSubscription), activateSubscription);
router.post("/clients/:id/end-subscription", validate(schemas.params.objectId, "params"), endSubscription);
router.get("/dashboard-summary", getDashboardSummary);
router.get("/recent-activity", getRecentActivity);

// Packages
router.post("/packages", validate(schemas.coach.createPackage), createPackage);
router.patch("/packages/:id", validate(schemas.params.objectId, "params"), validate(schemas.coach.updatePackage), updatePackage);
router.get("/packages", getPackages);

// Exercise library
router.get("/exercises", getExercises);
router.post("/exercises", validate(schemas.coach.createExercise), createExercise);
router.post("/exercises/starter", addStarterExercises);
router.patch("/exercises/:id", validate(schemas.params.objectId, "params"), validate(schemas.coach.updateExercise), updateExercise);

// Payments
router.get("/payments", validate(schemas.query.payments, "query"), getCoachPayments);
router.get("/payments/:id", validate(schemas.params.objectId, "params"), getCoachPaymentById);
router.post("/payments/:id/void", validate(schemas.params.objectId, "params"), validate(schemas.coach.voidPayment), voidPayment);

// The coach's own profile and the clients' logs
router.get("/profile", getCoachProfile);
router.patch("/profile", updateCoachProfile);
router.get("/logs", getCoachLogs);
router.patch("/logs/:type/:id/status", updateLogStatus);

// Routes about one client
router.get("/customer-details/:id", validate(schemas.params.objectId, "params"), checkCoachCustomerAccess("id"), getCustomerDetails);
router.get("/customer-logs/:id", validate(schemas.params.objectId, "params"), checkCoachCustomerAccess("id"), getCustomerLogs);
router.get("/customer-progress/:id", validate(schemas.params.objectId, "params"), checkCoachCustomerAccess("id"), validate(schemas.query.dateRange, "query"), getCustomerProgress);
router.patch("/customer-profile/:id", validate(schemas.params.objectId, "params"), validate(schemas.coach.updateCustomerProfile), checkCoachCustomerAccess("id"), updateCustomerProfile);
router.post("/adherence-score", validate(schemas.coach.submitAdherenceScore), submitAdherenceScore);

export default router;
