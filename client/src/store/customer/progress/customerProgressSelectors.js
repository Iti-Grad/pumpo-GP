import useCustomerProgressStore from './customerProgressStore';

export const useCustomerScores = () =>
  useCustomerProgressStore((state) => state.scores);

export const useCustomerProgressPhotos = () =>
  useCustomerProgressStore((state) => state.progressPhotos);

export const useIsLoadingCustomerScores = () =>
  useCustomerProgressStore((state) => state.isLoadingScores);

export const useIsLoadingProgressPhotos = () =>
  useCustomerProgressStore((state) => state.isLoadingPhotos);

export const useIsUploadingProgressPhotos = () =>
  useCustomerProgressStore((state) => state.isUploadingPhotos);

export const useCustomerProgressError = () =>
  useCustomerProgressStore((state) => state.error);

export const useFetchCustomerScores = () =>
  useCustomerProgressStore((state) => state.fetchScores);

export const useFetchProgressPhotos = () =>
  useCustomerProgressStore((state) => state.fetchProgressPhotos);

export const useSubmitProgressPhotos = () =>
  useCustomerProgressStore((state) => state.submitProgressPhotos);

export const useDeleteProgressPhoto = () =>
  useCustomerProgressStore((state) => state.deleteProgressPhoto);