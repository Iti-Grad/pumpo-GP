import useOverviewStore from './overviewStore';

export const useDashboardSummary = () => useOverviewStore((state) => state.dashboardSummary);
export const useRecentActivity = () => useOverviewStore((state) => state.recentActivity);
export const useIsLoadingSummary = () => useOverviewStore((state) => state.isLoadingSummary);
export const useIsLoadingActivity = () => useOverviewStore((state) => state.isLoadingActivity);
export const useOverviewError = () => useOverviewStore((state) => state.error);

export const useOverviewActions = () => useOverviewStore((state) => ({
  fetchDashboardSummary: state.fetchDashboardSummary,
  fetchRecentActivity: state.fetchRecentActivity,
  clearError: state.clearError,
}));