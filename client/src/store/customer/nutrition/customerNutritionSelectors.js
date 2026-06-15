import useCustomerNutritionStore from './customerNutritionStore';

export const useCustomerNutritionLogs = () => useCustomerNutritionStore((state) => state.nutritionLogs);
export const useIsLoadingCustomerNutrition = () => useCustomerNutritionStore((state) => state.isLoadingNutrition);
export const useCustomerNutritionError = () => useCustomerNutritionStore((state) => state.error);

export const useFetchNutritionLogs = () => useCustomerNutritionStore((state) => state.fetchNutritionLogs);
export const useCreateNutritionLog = () => useCustomerNutritionStore((state) => state.createNutritionLog);
export const useDeleteNutritionLog = () => useCustomerNutritionStore((state) => state.deleteNutritionLog);