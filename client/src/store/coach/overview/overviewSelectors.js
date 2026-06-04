import useOverviewStore from './overviewStore';

export const useDashboardSummary = () => useOverviewStore((state) => state.dashboardSummary);
export const useRecentActivity = () => useOverviewStore((state) => state.recentActivity);
export const useIsLoadingSummary = () => useOverviewStore((state) => state.isLoadingSummary);
export const useIsLoadingActivity = () => useOverviewStore((state) => state.isLoadingActivity);
export const useOverviewError = () => useOverviewStore((state) => state.error);

// each action as a separate selector to avoid infinite loop
export const useFetchDashboardSummary = () => useOverviewStore((state) => state.fetchDashboardSummary);
export const useFetchRecentActivity = () => useOverviewStore((state) => state.fetchRecentActivity);
export const useClearOverviewError = () => useOverviewStore((state) => state.clearError);