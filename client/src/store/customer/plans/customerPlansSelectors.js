import useCustomerPlansStore from './customerPlansStore';

export const useCustomerPlans = () => useCustomerPlansStore((state) => state.plans);
export const useCustomerActivePlan = () => useCustomerPlansStore((state) => state.activePlan);
export const useIsLoadingCustomerPlans = () => useCustomerPlansStore((state) => state.isLoadingPlans);
export const useCustomerPlansError = () => useCustomerPlansStore((state) => state.error);
export const useFetchCustomerPlans = () => useCustomerPlansStore((state) => state.fetchPlans);
