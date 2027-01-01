import i18n from 'i18next';
import API from './api';

// The AI answers in the language that the coach chose here, which can differ from the browser's
const inMyLanguage = () => ({ headers: { 'Accept-Language': i18n.language || 'en' } });

// POST /api/v1/analysis/:customerId
export const generateMonthlyAnalysisService = (customerId) =>
    API.post(`/analysis/${customerId}`, undefined, inMyLanguage());

// GET /api/v1/analysis/:customerId/latest
export const fetchLatestAnalysisService = (customerId) =>
    API.get(`/analysis/${customerId}/latest`);

// POST /api/v1/analysis/:customerId/recommendations
export const generateRecommendationsService = (customerId) =>
    API.post(`/analysis/${customerId}/recommendations`, undefined, inMyLanguage());

// POST /api/v1/analysis/:customerId/plan-adjustment
export const generatePlanAdjustmentService = (customerId) =>
    API.post(`/analysis/${customerId}/plan-adjustment`, undefined, inMyLanguage());

// GET /api/v1/analysis/:customerId/plan-adjustment
export const fetchLatestPlanAdjustmentService = (customerId) =>
    API.get(`/analysis/${customerId}/plan-adjustment`);

// POST /api/v1/plan-adjustments/:adjustmentId/approve
// overrides: optional { workoutChanges: [{ suggestedValue }], nutritionChanges: [{ suggestedValue }] }
// positionally aligned with the proposal's stored change arrays, for coach-edited values.
export const approvePlanAdjustmentService = (adjustmentId, coachNotes, overrides) =>
    API.post(`/plan-adjustments/${adjustmentId}/approve`, { ...(coachNotes ? { coachNotes } : {}), ...(overrides || {}) });

// POST /api/v1/plan-adjustments/:adjustmentId/reject
export const rejectPlanAdjustmentService = (adjustmentId, coachNotes) =>
    API.post(`/plan-adjustments/${adjustmentId}/reject`, coachNotes ? { coachNotes } : {});
