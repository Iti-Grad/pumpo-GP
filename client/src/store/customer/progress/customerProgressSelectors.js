import useCustomerProgressStore from './customerProgressStore';

export const useCustomerScores = () => useCustomerProgressStore((state) => state.scores);
export const useIsLoadingCustomerScores = () => useCustomerProgressStore((state) => state.isLoadingScores);
export const useCustomerProgressError = () => useCustomerProgressStore((state) => state.error);

export const useFetchCustomerScores = () => useCustomerProgressStore((state) => state.fetchScores);