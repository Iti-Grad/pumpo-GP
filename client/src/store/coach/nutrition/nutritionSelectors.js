import useNutritionStore from './nutritionStore';

export const useNutritionLogs = () => useNutritionStore((state) => state.nutritionLogs);
export const useSelectedNutritionLog = () => useNutritionStore((state) => state.selectedLog);
export const useNutritionPagination = () => useNutritionStore((state) => state.pagination);
export const useIsLoadingNutrition = () => useNutritionStore((state) => state.isLoadingLogs);
export const useNutritionError = () => useNutritionStore((state) => state.error);

export const useNutritionActions = () => useNutritionStore((state) => ({
  fetchNutritionLogs: state.fetchNutritionLogs,
  fetchNutritionLogById: state.fetchNutritionLogById,
  createNutritionLog: state.createNutritionLog,
  updateNutritionLog: state.updateNutritionLog,
  deleteNutritionLog: state.deleteNutritionLog,
  clearSelectedLog: state.clearSelectedLog,
  clearError: state.clearError,
}));