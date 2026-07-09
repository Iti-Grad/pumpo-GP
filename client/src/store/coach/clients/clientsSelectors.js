import useClientsStore from './clientsStore';

export const useClients = () => useClientsStore((state) => state.clients);
export const useClientsPagination = () => useClientsStore((state) => state.pagination);
export const useSelectedClient = () => useClientsStore((state) => state.selectedClient);
export const useClientProgress = () => useClientsStore((state) => state.clientProgress);
export const useIsLoadingClients = () => useClientsStore((state) => state.isLoadingClients);
export const useIsLoadingDetails = () => useClientsStore((state) => state.isLoadingDetails);
export const useClientsError = () => useClientsStore((state) => state.error);

export const useClientsActions = () => useClientsStore((state) => ({
  fetchClients: state.fetchClients,
  fetchClientDetails: state.fetchClientDetails,
  fetchClientProgress: state.fetchClientProgress,
  updateClientProfile: state.updateClientProfile,
  clearSelectedClient: state.clearSelectedClient,
  clearError: state.clearError,
}));