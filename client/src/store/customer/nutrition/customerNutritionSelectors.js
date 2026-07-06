import useCustomerNutritionStore from './customerNutritionStore';

export const useCustomerNutritionLogs = () =>
  useCustomerNutritionStore((state) => state.nutritionLogs);

export const useCustomerNutritionPlan = () =>
  useCustomerNutritionStore((state) => state.nutritionPlan);

export const useIsLoadingCustomerNutrition = () =>
  useCustomerNutritionStore((state) => state.isLoadingNutrition);

export const useIsLoadingNutritionPlan = () =>
  useCustomerNutritionStore((state) => state.isLoadingPlan);

export const useCustomerNutritionError = () =>
  useCustomerNutritionStore((state) => state.error);

export const useFetchNutritionLogs = () =>
  useCustomerNutritionStore((state) => state.fetchNutritionLogs);

export const useFetchNutritionPlan = () =>
  useCustomerNutritionStore((state) => state.fetchNutritionPlan);

export const useCreateNutritionLog = () =>
  useCustomerNutritionStore((state) => state.createNutritionLog);

export const useDeleteNutritionLog = () =>
  useCustomerNutritionStore((state) => state.deleteNutritionLog);

export const useUpdateNutritionLog = () => 
  useCustomerNutritionStore((s) => s.updateNutritionLog);
