import { create } from 'zustand';
import {
  generateMonthlyAnalysisService,
  fetchLatestAnalysisService,
  generateRecommendationsService,
  generatePlanAdjustmentService,
  fetchLatestPlanAdjustmentService,
  approvePlanAdjustmentService,
  rejectPlanAdjustmentService,
} from '../../../services/aiAnalysis.service';

const useAnalysisStore = create((set, get) => {
  // An answer can arrive after the coach moved on to another client. It must not appear there.
  const isShown = (customerId) => get().customerId === customerId;

  return {
  customerId: null,

  // ── analysis ──
  analysis: null,
  isLoadingAnalysis: false,
  isGeneratingAnalysis: false,

  // ── recommendations ──
  isGeneratingRecommendations: false,

  // ── plan adjustment ──
  planAdjustment: null,
  isLoadingPlanAdjustment: false,
  isGeneratingPlanAdjustment: false,
  isApprovingPlanAdjustment: false,
  isRejectingPlanAdjustment: false,

  error: null,

  // GET /api/v1/analysis/:customerId/latest
  fetchLatestAnalysis: async (customerId) => {
    set({ isLoadingAnalysis: true, error: null });
    try {
      const res = await fetchLatestAnalysisService(customerId);
      if (!isShown(customerId)) return null;
      set({ analysis: res.data.data, isLoadingAnalysis: false });
    } catch (err) {
      if (!isShown(customerId)) return null;
      set({ error: err.response?.data?.message || 'Failed to fetch client analysis', isLoadingAnalysis: false });
    }
  },

  // POST /api/v1/analysis/:customerId
  generateAnalysis: async (customerId) => {
    set({ isGeneratingAnalysis: true, error: null });
    try {
      const res = await generateMonthlyAnalysisService(customerId);
      if (!isShown(customerId)) return null;
      set({ analysis: res.data.data, isGeneratingAnalysis: false });
      return res.data.data;
    } catch (err) {
      if (!isShown(customerId)) return null;
      const message = err.response?.data?.message || 'Failed to generate client analysis';
      set({ error: message, isGeneratingAnalysis: false });
      throw new Error(message, { cause: err });
    }
  },

  // POST /api/v1/analysis/:customerId/recommendations
  generateRecommendations: async (customerId) => {
    set({ isGeneratingRecommendations: true, error: null });
    try {
      const res = await generateRecommendationsService(customerId);
      if (!isShown(customerId)) return null;
      const { recommendations } = res.data.data;
      set((state) => ({
        analysis: state.analysis ? { ...state.analysis, recommendations } : state.analysis,
        isGeneratingRecommendations: false,
      }));
      return res.data.data;
    } catch (err) {
      if (!isShown(customerId)) return null;
      const message = err.response?.data?.message || 'Failed to generate recommendations';
      set({ error: message, isGeneratingRecommendations: false });
      throw new Error(message, { cause: err });
    }
  },

  // GET /api/v1/analysis/:customerId/plan-adjustment
  fetchLatestPlanAdjustment: async (customerId) => {
    set({ isLoadingPlanAdjustment: true, error: null });
    try {
      const res = await fetchLatestPlanAdjustmentService(customerId);
      if (!isShown(customerId)) return null;
      set({ planAdjustment: res.data.data, isLoadingPlanAdjustment: false });
    } catch (err) {
      if (!isShown(customerId)) return null;
      set({ error: err.response?.data?.message || 'Failed to fetch plan adjustment proposal', isLoadingPlanAdjustment: false });
    }
  },

  // POST /api/v1/analysis/:customerId/plan-adjustment
  generatePlanAdjustment: async (customerId) => {
    set({ isGeneratingPlanAdjustment: true, error: null });
    try {
      const res = await generatePlanAdjustmentService(customerId);
      if (!isShown(customerId)) return null;
      set({ planAdjustment: res.data.data, isGeneratingPlanAdjustment: false });
      return res.data.data;
    } catch (err) {
      if (!isShown(customerId)) return null;
      const message = err.response?.data?.message || 'Failed to generate plan adjustment proposal';
      set({ error: message, isGeneratingPlanAdjustment: false });
      throw new Error(message, { cause: err });
    }
  },

  // POST /api/v1/plan-adjustments/:adjustmentId/approve
  approvePlanAdjustment: async (adjustmentId, coachNotes, overrides) => {
    set({ isApprovingPlanAdjustment: true, error: null });
    try {
      const res = await approvePlanAdjustmentService(adjustmentId, coachNotes, overrides);
      set((state) => ({
        planAdjustment: state.planAdjustment?._id === adjustmentId
          ? { ...state.planAdjustment, status: 'approved' }
          : state.planAdjustment,
        isApprovingPlanAdjustment: false,
      }));
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to approve plan adjustment';
      set({ error: message, isApprovingPlanAdjustment: false });
      throw new Error(message, { cause: err });
    }
  },

  // POST /api/v1/plan-adjustments/:adjustmentId/reject
  rejectPlanAdjustment: async (adjustmentId, coachNotes) => {
    set({ isRejectingPlanAdjustment: true, error: null });
    try {
      const res = await rejectPlanAdjustmentService(adjustmentId, coachNotes);
      set((state) => ({
        planAdjustment: state.planAdjustment?._id === adjustmentId
          ? { ...state.planAdjustment, status: 'rejected' }
          : state.planAdjustment,
        isRejectingPlanAdjustment: false,
      }));
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to reject plan adjustment';
      set({ error: message, isRejectingPlanAdjustment: false });
      throw new Error(message, { cause: err });
    }
  },

  // Empties the page for another client
  showClient: (customerId) => set({
    customerId, analysis: null, planAdjustment: null, error: null,
    isGeneratingAnalysis: false, isGeneratingRecommendations: false, isGeneratingPlanAdjustment: false,
  }),
  clearError: () => set({ error: null }),
  };
});

export default useAnalysisStore;
