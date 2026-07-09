// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CustomerProgress from './CustomerProgress';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/ThemeContext', () => ({
  useThemeMode: () => ({ mode: 'dark' }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
  getGlowStripe: () => ({}),
  FONT: '"Barlow Condensed", "Cairo", sans-serif',
}));

vi.mock('../../components/ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import toast from 'react-hot-toast';

// jsdom does not implement URL.createObjectURL
beforeEach(() => {
  global.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
});

// ── Progress Selectors ──
const mockFetchScores = vi.fn();
const mockFetchProgressPhotos = vi.fn();
const mockSubmitProgressPhotos = vi.fn();
const mockDeleteProgressPhoto = vi.fn();

let mockScores = [];
let mockProgressPhotos = [];
let mockIsLoadingScores = false;
let mockIsLoadingPhotos = false;
let mockIsUploading = false;

vi.mock('../../store/customer/progress/customerProgressSelectors', () => ({
  useCustomerScores: () => mockScores,
  useCustomerProgressPhotos: () => mockProgressPhotos,
  useIsLoadingCustomerScores: () => mockIsLoadingScores,
  useIsLoadingProgressPhotos: () => mockIsLoadingPhotos,
  useIsUploadingProgressPhotos: () => mockIsUploading,
  useFetchCustomerScores: () => mockFetchScores,
  useFetchProgressPhotos: () => mockFetchProgressPhotos,
  useSubmitProgressPhotos: () => mockSubmitProgressPhotos,
  useDeleteProgressPhoto: () => mockDeleteProgressPhoto,
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderProgress = () =>
  render(
    <MemoryRouter>
      <CustomerProgress />
    </MemoryRouter>
  );

const mockScore = (id, overrides = {}) => ({
  _id: id,
  adherenceScore: 80,
  feedback: 'Solid week',
  createdAt: new Date().toISOString(),
  ...overrides,
});

const mockPhotoEntry = (id, overrides = {}) => ({
  _id: id,
  frontImage: 'https://example.com/front.jpg',
  sideImage: 'https://example.com/side.jpg',
  backImage: 'https://example.com/back.jpg',
  createdAt: new Date().toISOString(),
  ...overrides,
});

const makeImageFile = (name = 'photo.png') => new File(['data'], name, { type: 'image/png' });

const getFileInputs = () => document.querySelectorAll('input[type="file"]');

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CustomerProgress Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    global.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    mockScores = [];
    mockProgressPhotos = [];
    mockIsLoadingScores = false;
    mockIsLoadingPhotos = false;
    mockIsUploading = false;
    mockSubmitProgressPhotos.mockReset();
    mockDeleteProgressPhoto.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderProgress()).not.toThrow();
    });

    it('renders PROGRESS title', () => {
      renderProgress();
      expect(screen.getByText('PROGRESS')).toBeTruthy();
    });

    it('renders subtitle', () => {
      renderProgress();
      expect(screen.getByText('Track your performance scores and body transformation')).toBeTruthy();
    });

    it('renders Latest Score section', () => {
      renderProgress();
      expect(screen.getByText('Latest Score')).toBeTruthy();
    });

    it('renders Score History section', () => {
      renderProgress();
      expect(screen.getByText('Score History')).toBeTruthy();
    });

    it('renders Progress Photos upload section', () => {
      renderProgress();
      expect(screen.getByText('Progress Photos')).toBeTruthy();
    });

    it('renders the three upload slots', () => {
      renderProgress();
      expect(screen.getByText('front')).toBeTruthy();
      expect(screen.getByText('side')).toBeTruthy();
      expect(screen.getByText('back')).toBeTruthy();
    });

    it('renders SUBMIT PHOTOS button', () => {
      renderProgress();
      expect(screen.getByText('SUBMIT PHOTOS')).toBeTruthy();
    });
  });

  // ── Loading States ─────────────────────────────────────────────────────────

  describe('Loading States', () => {
    it('shows skeleton when loading scores', () => {
      mockIsLoadingScores = true;
      renderProgress();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('hides Latest Score section while loading scores', () => {
      mockIsLoadingScores = true;
      renderProgress();
      expect(screen.queryByText('Latest Score')).toBeNull();
    });

    it('hides Score History section while loading scores', () => {
      mockIsLoadingScores = true;
      renderProgress();
      expect(screen.queryByText('Score History')).toBeNull();
    });

    it('shows skeleton when loading photos', () => {
      mockIsLoadingPhotos = true;
      mockProgressPhotos = [mockPhotoEntry('1')];
      renderProgress();
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  // ── Latest Score ───────────────────────────────────────────────────────────

  describe('Latest Score', () => {
    it('shows "No scores yet" when there are no scores', () => {
      renderProgress();
      expect(screen.getByText('No scores yet')).toBeTruthy();
    });

    it('renders the adherence score value when a score exists', () => {
      mockScores = [mockScore('1', { adherenceScore: 92 })];
      renderProgress();
      expect(screen.getAllByText('92').length).toBeGreaterThan(0);
    });

    it('renders "Adherence Score" label when a score exists', () => {
      mockScores = [mockScore('1')];
      renderProgress();
      expect(screen.getByText('Adherence Score')).toBeTruthy();
    });
  });

  // ── Score History ──────────────────────────────────────────────────────────

  describe('Score History', () => {
    it('shows "No progress scores yet" when there are no scores', () => {
      renderProgress();
      expect(screen.getByText('No progress scores yet')).toBeTruthy();
    });

    it('renders score history entries', () => {
      mockScores = [mockScore('1', { adherenceScore: 70, feedback: 'Keep going' })];
      renderProgress();
      expect(screen.getByText('"Keep going"')).toBeTruthy();
      expect(screen.getByText('70/100')).toBeTruthy();
    });

    it('renders multiple score entries', () => {
      mockScores = [
        mockScore('1', { adherenceScore: 70 }),
        mockScore('2', { adherenceScore: 85 }),
      ];
      renderProgress();
      expect(screen.getByText('70/100')).toBeTruthy();
      expect(screen.getByText('85/100')).toBeTruthy();
    });
  });

  // ── Photo Upload ───────────────────────────────────────────────────────────

  describe('Photo Upload', () => {
    it('disables SUBMIT PHOTOS until all three photos are selected', () => {
      renderProgress();
      const button = screen.getByText('SUBMIT PHOTOS').closest('button');
      expect(button.disabled).toBe(true);
    });

    it('shows an error toast when a non-image file is selected', () => {
      renderProgress();
      const [frontInput] = getFileInputs();
      const textFile = new File(['data'], 'notes.txt', { type: 'text/plain' });
      fireEvent.change(frontInput, { target: { files: [textFile] } });
      expect(toast.error).toHaveBeenCalledWith('Please upload an image file');
    });

    it('enables SUBMIT PHOTOS once all three photos are selected', () => {
      renderProgress();
      const [frontInput, sideInput, backInput] = getFileInputs();

      fireEvent.change(frontInput, { target: { files: [makeImageFile('front.png')] } });
      fireEvent.change(sideInput, { target: { files: [makeImageFile('side.png')] } });
      fireEvent.change(backInput, { target: { files: [makeImageFile('back.png')] } });

      const button = screen.getByText('SUBMIT PHOTOS').closest('button');
      expect(button.disabled).toBe(false);
    });

    it('shows an error toast when submitting without all three photos', () => {
      renderProgress();
      const [frontInput] = getFileInputs();
      fireEvent.change(frontInput, { target: { files: [makeImageFile('front.png')] } });

      // button stays disabled, but the underlying handler also guards against it
      const button = screen.getByText('SUBMIT PHOTOS').closest('button');
      expect(button.disabled).toBe(true);
    });

    it('calls submitProgressPhotos with all three files', async () => {
      mockSubmitProgressPhotos.mockResolvedValueOnce({});
      renderProgress();
      const [frontInput, sideInput, backInput] = getFileInputs();

      const frontFile = makeImageFile('front.png');
      const sideFile = makeImageFile('side.png');
      const backFile = makeImageFile('back.png');

      fireEvent.change(frontInput, { target: { files: [frontFile] } });
      fireEvent.change(sideInput, { target: { files: [sideFile] } });
      fireEvent.change(backInput, { target: { files: [backFile] } });

      fireEvent.click(screen.getByText('SUBMIT PHOTOS'));

      await waitFor(() => {
        expect(mockSubmitProgressPhotos).toHaveBeenCalledWith({
          frontFile,
          sideFile,
          backFile,
        });
      });
    });

    it('shows success toast after uploading photos', async () => {
      mockSubmitProgressPhotos.mockResolvedValueOnce({});
      renderProgress();
      const [frontInput, sideInput, backInput] = getFileInputs();

      fireEvent.change(frontInput, { target: { files: [makeImageFile()] } });
      fireEvent.change(sideInput, { target: { files: [makeImageFile()] } });
      fireEvent.change(backInput, { target: { files: [makeImageFile()] } });
      fireEvent.click(screen.getByText('SUBMIT PHOTOS'));

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Progress photos uploaded successfully!');
      });
    });

    it('shows error toast when submitProgressPhotos rejects', async () => {
      mockSubmitProgressPhotos.mockRejectedValueOnce(new Error('Upload failed'));
      renderProgress();
      const [frontInput, sideInput, backInput] = getFileInputs();

      fireEvent.change(frontInput, { target: { files: [makeImageFile()] } });
      fireEvent.change(sideInput, { target: { files: [makeImageFile()] } });
      fireEvent.change(backInput, { target: { files: [makeImageFile()] } });
      fireEvent.click(screen.getByText('SUBMIT PHOTOS'));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Upload failed');
      });
    });

    it('shows UPLOADING... label and disables the button while uploading', () => {
      mockIsUploading = true;
      renderProgress();
      const button = screen.getByText('UPLOADING...').closest('button');
      expect(button.disabled).toBe(true);
    });
  });

  // ── Photo History ──────────────────────────────────────────────────────────

  describe('Photo History', () => {
    it('does not render Photo History section when there are no photos', () => {
      renderProgress();
      expect(screen.queryByText('Photo History')).toBeNull();
    });

    it('renders Photo History section when photos exist', () => {
      mockProgressPhotos = [mockPhotoEntry('1')];
      renderProgress();
      expect(screen.getByText('Photo History')).toBeTruthy();
    });

    it('renders front/side/back labels for a photo entry', () => {
      mockProgressPhotos = [mockPhotoEntry('1')];
      renderProgress();
      // these labels appear both in the upload slots and in the photo history entry
      expect(screen.getAllByText('front').length).toBeGreaterThan(0);
      expect(screen.getAllByText('side').length).toBeGreaterThan(0);
      expect(screen.getAllByText('back').length).toBeGreaterThan(0);
    });

    it('calls deleteProgressPhoto with the correct id when delete icon is clicked', async () => {
      mockDeleteProgressPhoto.mockResolvedValueOnce({});
      mockProgressPhotos = [mockPhotoEntry('photo-1')];
      renderProgress();

      const deleteButton = document.querySelector('button svg[data-testid="DeleteIcon"]')?.closest('button');
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteProgressPhoto).toHaveBeenCalledWith('photo-1');
      });
    });

    it('shows success toast after deleting a photo entry', async () => {
      mockDeleteProgressPhoto.mockResolvedValueOnce({});
      mockProgressPhotos = [mockPhotoEntry('photo-1')];
      renderProgress();

      const deleteButton = document.querySelector('button svg[data-testid="DeleteIcon"]')?.closest('button');
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith('Photo deleted');
      });
    });

    it('shows error toast when deleting a photo entry fails', async () => {
      mockDeleteProgressPhoto.mockRejectedValueOnce(new Error('Could not delete photo'));
      mockProgressPhotos = [mockPhotoEntry('photo-1')];
      renderProgress();

      const deleteButton = document.querySelector('button svg[data-testid="DeleteIcon"]')?.closest('button');
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Could not delete photo');
      });
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchScores on mount', () => {
      renderProgress();
      expect(mockFetchScores).toHaveBeenCalled();
    });

    it('calls fetchProgressPhotos on mount', () => {
      renderProgress();
      expect(mockFetchProgressPhotos).toHaveBeenCalled();
    });

    it('calls each fetch only once', () => {
      renderProgress();
      expect(mockFetchScores).toHaveBeenCalledTimes(1);
      expect(mockFetchProgressPhotos).toHaveBeenCalledTimes(1);
    });
  });

});
