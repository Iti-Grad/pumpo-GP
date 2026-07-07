import { useShallow } from 'zustand/react/shallow';
import useAnalysisStore from './analysisStore';

export const useAnalysis = () => useAnalysisStore((state) => state.analysis);
export const useIsLoadingAnalysis = () => useAnalysisStore((state) => state.isLoadingAnalysis);
export const useIsGeneratingAnalysis = () => useAnalysisStore((state) => state.isGeneratingAnalysis);
export const useIsGeneratingRecommendations = () => useAnalysisStore((state) => state.isGeneratingRecommendations);

export const usePlanAdjustment = () => useAnalysisStore((state) => state.planAdjustment);
export const useIsLoadingPlanAdjustment = () => useAnalysisStore((state) => state.isLoadingPlanAdjustment);
export const useIsGeneratingPlanAdjustment = () => useAnalysisStore((state) => state.isGeneratingPlanAdjustment);
export const useIsApprovingPlanAdjustment = () => useAnalysisStore((state) => state.isApprovingPlanAdjustment);
export const useIsRejectingPlanAdjustment = () => useAnalysisStore((state) => state.isRejectingPlanAdjustment);

export const useAnalysisError = () => useAnalysisStore((state) => state.error);

export const useAnalysisActions = () => useAnalysisStore(useShallow((state) => ({
  fetchLatestAnalysis: state.fetchLatestAnalysis,
  generateAnalysis: state.generateAnalysis,
  generateRecommendations: state.generateRecommendations,
  fetchLatestPlanAdjustment: state.fetchLatestPlanAdjustment,
  generatePlanAdjustment: state.generatePlanAdjustment,
  approvePlanAdjustment: state.approvePlanAdjustment,
  rejectPlanAdjustment: state.rejectPlanAdjustment,
  clearAnalysis: state.clearAnalysis,
  clearError: state.clearError,
})));
