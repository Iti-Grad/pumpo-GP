import useCheckinsStore from './checkinsStore';

export const useClientLogs = () => useCheckinsStore((state) => state.clientLogs);
export const useScores = () => useCheckinsStore((state) => state.scores);
export const useIsLoadingLogs = () => useCheckinsStore((state) => state.isLoadingLogs);
export const useIsLoadingScores = () => useCheckinsStore((state) => state.isLoadingScores);
export const useCheckinsError = () => useCheckinsStore((state) => state.error);

export const useCheckinsActions = () => useCheckinsStore((state) => ({
  fetchClientLogs: state.fetchClientLogs,
  fetchScores: state.fetchScores,
  submitAdherenceScore: state.submitAdherenceScore,
  updateScore: state.updateScore,
  clearLogs: state.clearLogs,
  clearError: state.clearError,
}));