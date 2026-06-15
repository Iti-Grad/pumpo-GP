import useCustomerCheckinStore from './customerCheckinStore';

export const useCustomerCheckins = () => useCustomerCheckinStore((state) => state.checkins);
export const useIsLoadingCheckins = () => useCustomerCheckinStore((state) => state.isLoadingCheckins);
export const useIsSubmittingCheckin = () => useCustomerCheckinStore((state) => state.isSubmitting);
export const useCustomerCheckinError = () => useCustomerCheckinStore((state) => state.error);

export const useFetchCheckins = () => useCustomerCheckinStore((state) => state.fetchCheckins);
export const useSubmitCheckin = () => useCustomerCheckinStore((state) => state.submitCheckin);