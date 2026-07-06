import useCustomerCheckinStore from './customerCheckinStore';

export const useCustomerCheckins = () =>
  useCustomerCheckinStore((state) => state.checkins);

export const useIsLoadingCheckins = () =>
  useCustomerCheckinStore((state) => state.isLoadingCheckins);

export const useIsSubmittingCheckin = () =>
  useCustomerCheckinStore((state) => state.isSubmitting);

export const useCheckinError = () =>
  useCustomerCheckinStore((state) => state.error);

export const useFetchCheckins = () =>
  useCustomerCheckinStore((state) => state.fetchCheckins);

export const useSubmitCheckin = () =>
  useCustomerCheckinStore((state) => state.submitCheckin);

export const useDeleteCheckin = () =>
  useCustomerCheckinStore((state) => state.deleteCheckin);


export const useCheckinAnalysisMap   = () => 
  useCustomerCheckinStore((s) => s.analysisByCheckinId);
export const useLoadingAnalysisIds   = () => 
  useCustomerCheckinStore((s) => s.loadingAnalysisIds);
export const useFetchCheckinAnalysis = () => 
  useCustomerCheckinStore((s) => s.fetchCheckinAnalysis);