// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import PaymentsTable from './PaymentsTable';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
  getLimeAlpha: () => 'rgba(198,241,53,0.1)',
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const defaultProps = {
  payments: [],
  isLoading: false,
  total: 0,
  page: 0,
  rowsPerPage: 5,
  onPageChange: vi.fn(),
  onRowsPerPageChange: vi.fn(),
  isDark: true,
  accent: '#C6F135',
  isRTL: false,
  t,
};

const renderTable = (props = {}) =>
  render(<PaymentsTable {...defaultProps} {...props} />);

const mockPayment = (overrides = {}) => ({
  _id: 'pay-1',
  userId: { profile: { fullName: 'Alice Smith' }, email: 'alice@example.com' },
  amount: 49.5,
  paymentMethod: 'card',
  status: 'completed',
  createdAt: '2026-03-05T00:00:00.000Z',
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('PaymentsTable', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderTable()).not.toThrow();
    });

    it('renders the table column headers', () => {
      renderTable();
      expect(screen.getByText('coach.payments.col_client')).toBeTruthy();
      expect(screen.getByText('coach.payments.col_amount')).toBeTruthy();
      expect(screen.getByText('coach.payments.col_method')).toBeTruthy();
      expect(screen.getByText('coach.payments.col_status')).toBeTruthy();
      expect(screen.getByText('coach.payments.col_date')).toBeTruthy();
    });

    it('renders the pagination control', () => {
      renderTable({ total: 20 });
      expect(document.querySelector('.MuiTablePagination-root')).toBeTruthy();
    });
  });

  // ── Loading State ──────────────────────────────────────────────────────────

  describe('Loading State', () => {
    it('shows skeleton rows while loading', () => {
      renderTable({ isLoading: true });
      const skeletons = document.querySelectorAll('.MuiSkeleton-root');
      // 5 rows x 5 cells
      expect(skeletons.length).toBe(25);
    });

    it('does not render payment rows while loading', () => {
      renderTable({ isLoading: true, payments: [mockPayment()] });
      expect(screen.queryByText('Alice Smith')).toBeNull();
    });
  });

  // ── Empty State ────────────────────────────────────────────────────────────

  describe('Empty State', () => {
    it('shows the empty message when there are no payments', () => {
      renderTable({ payments: [] });
      expect(screen.getByText('coach.payments.empty')).toBeTruthy();
    });
  });

  // ── Payment Rows ───────────────────────────────────────────────────────────

  describe('Payment Rows', () => {
    it('renders the client name', () => {
      renderTable({ payments: [mockPayment({ userId: { profile: { fullName: 'Alice Smith' } } })] });
      expect(screen.getByText('Alice Smith')).toBeTruthy();
    });

    it('renders client initials in the avatar', () => {
      renderTable({ payments: [mockPayment({ userId: { profile: { fullName: 'Alice Smith' } } })] });
      expect(screen.getByText('AS')).toBeTruthy();
    });

    it('falls back to username when fullName is missing', () => {
      renderTable({ payments: [mockPayment({ userId: { username: 'aliceuser' } })] });
      expect(screen.getByText('aliceuser')).toBeTruthy();
    });

    it('falls back to email when fullName and username are missing', () => {
      renderTable({ payments: [mockPayment({ userId: { email: 'alice@example.com' } })] });
      expect(screen.getByText('alice@example.com')).toBeTruthy();
    });

    it('shows "—" when there is no user info at all', () => {
      renderTable({ payments: [mockPayment({ userId: null })] });
      expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    });

    it('formats the amount with two decimal places and a dollar sign', () => {
      renderTable({ payments: [mockPayment({ amount: 49.5 })] });
      expect(screen.getByText('$49.50')).toBeTruthy();
    });

    it('formats a missing amount as $0.00', () => {
      renderTable({ payments: [mockPayment({ amount: null })] });
      expect(screen.getByText('$0.00')).toBeTruthy();
    });

    it('renders the translated payment method', () => {
      renderTable({ payments: [mockPayment({ paymentMethod: 'card' })] });
      expect(screen.getByText('coach.payments.method_card')).toBeTruthy();
    });

    it('shows "—" when payment method is missing', () => {
      renderTable({ payments: [mockPayment({ paymentMethod: null })] });
      expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    });

    it('renders the completed status chip', () => {
      renderTable({ payments: [mockPayment({ status: 'completed' })] });
      expect(screen.getByText('coach.payments.status_completed')).toBeTruthy();
    });

    it('renders the pending status chip', () => {
      renderTable({ payments: [mockPayment({ status: 'pending' })] });
      expect(screen.getByText('coach.payments.status_pending')).toBeTruthy();
    });

    it('renders the failed status chip', () => {
      renderTable({ payments: [mockPayment({ status: 'failed' })] });
      expect(screen.getByText('coach.payments.status_failed')).toBeTruthy();
    });

    it('falls back to the pending status meta for an unknown status', () => {
      renderTable({ payments: [mockPayment({ status: 'unknown_status' })] });
      expect(screen.getByText('coach.payments.status_pending')).toBeTruthy();
    });

    it('renders the formatted date', () => {
      renderTable({ payments: [mockPayment({ createdAt: '2026-03-05T00:00:00.000Z' })] });
      expect(screen.getByText(/Mar (4|5), 2026/)).toBeTruthy();
    });

    it('shows "—" when createdAt is missing', () => {
      renderTable({ payments: [mockPayment({ createdAt: null })] });
      expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    });

    it('renders multiple payment rows', () => {
      renderTable({
        payments: [
          mockPayment({ _id: '1', userId: { profile: { fullName: 'Alice Smith' } } }),
          mockPayment({ _id: '2', userId: { profile: { fullName: 'Bob Jones' } } }),
        ],
      });
      expect(screen.getByText('Alice Smith')).toBeTruthy();
      expect(screen.getByText('Bob Jones')).toBeTruthy();
    });
  });

  // ── Pagination ─────────────────────────────────────────────────────────────

  describe('Pagination', () => {
    it('calls onPageChange when the next page button is clicked', () => {
      const onPageChange = vi.fn();
      renderTable({ total: 20, page: 0, rowsPerPage: 5, onPageChange });
      const nextButton = screen.getByRole('button', { name: /next page/i });
      fireEvent.click(nextButton);
      expect(onPageChange).toHaveBeenCalled();
    });

    it('disables the previous page button on the first page', () => {
      renderTable({ total: 20, page: 0, rowsPerPage: 5 });
      const prevButton = screen.getByRole('button', { name: /previous page/i });
      expect(prevButton.disabled).toBe(true);
    });
  });

});
