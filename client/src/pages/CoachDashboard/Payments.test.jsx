// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Payments from './Payments';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (key) => key, isRTL: false }),
}));

vi.mock('../../theme/glowStripe', () => ({
  getAccentColor: () => '#C6F135',
  FONT: 'Inter',
}));

vi.mock('../../components/ui/SectionLabel', () => ({
  default: ({ children }) => <div data-testid="section-label">{children}</div>,
}));

vi.mock('../../components/coach-dashboard/payments/PaymentsSummaryCards', () => ({
  default: ({ cards, isLoading }) => (
    <div data-testid="payments-summary-cards">
      {cards.map((c, i) => (
        <div key={i} data-testid={`summary-card-${i}`}>
          <span>{c.label}</span>
          <span data-testid={`summary-value-${i}`}>{c.value}</span>
        </div>
      ))}
      {isLoading && <span data-testid="loading-indicator">Loading...</span>}
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/payments/PaymentsFilterChips', () => ({
  default: ({ activeFilter, onFilterChange }) => (
    <div data-testid="payments-filter-chips">
      <button data-testid="filter-all" onClick={() => onFilterChange('all')}>All</button>
      <button data-testid="filter-completed" onClick={() => onFilterChange('completed')}>Completed</button>
      <button data-testid="filter-pending" onClick={() => onFilterChange('pending')}>Pending</button>
      <span data-testid="active-filter">{activeFilter}</span>
    </div>
  ),
}));

vi.mock('../../components/coach-dashboard/payments/PaymentsTable', () => ({
  default: ({ payments, page, rowsPerPage, onPageChange, onRowsPerPageChange }) => (
    <div data-testid="payments-table">
      {payments.map((p, i) => (
        <div key={i} data-testid={`payment-row-${p._id}`}>{p.amount}</div>
      ))}
      <span data-testid="current-page">{page}</span>
      <button data-testid="next-page" onClick={(e) => onPageChange(e, page + 1)}>Next</button>
      <select data-testid="rows-select" onChange={onRowsPerPageChange}>
        <option value="10">10</option>
        <option value="20">20</option>
      </select>
    </div>
  ),
}));

// ── Payments Store ──
const mockFetchPayments = vi.fn();
let mockPayments = [];
let mockTotalRevenue = 0;
let mockTotal = 0;
let mockIsLoading = false;

vi.mock('../../store/coach/payments/paymentsStore', () => ({
  default: () => ({
    payments: mockPayments,
    totalRevenue: mockTotalRevenue,
    total: mockTotal,
    isLoading: mockIsLoading,
    fetchPayments: mockFetchPayments,
  }),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const renderPayments = () =>
  render(
    <MemoryRouter>
      <Payments />
    </MemoryRouter>
  );

const mockPayment = (id, amount, status = 'completed') => ({
  _id: id, amount, status,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Payments Page', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockPayments = [];
    mockTotalRevenue = 0;
    mockTotal = 0;
    mockIsLoading = false;
  });

  afterEach(() => {
    cleanup();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderPayments()).not.toThrow();
    });

    it('renders dashboard label', () => {
      renderPayments();
      expect(screen.getByText('coach.dashboard')).toBeTruthy();
    });

    it('renders payments title', () => {
      renderPayments();
      expect(screen.getByText('sidebar.payments')).toBeTruthy();
    });

    it('renders summary cards', () => {
      renderPayments();
      expect(screen.getByTestId('payments-summary-cards')).toBeTruthy();
    });

    it('renders filter chips', () => {
      renderPayments();
      expect(screen.getByTestId('payments-filter-chips')).toBeTruthy();
    });

    it('renders payments table', () => {
      renderPayments();
      expect(screen.getByTestId('payments-table')).toBeTruthy();
    });
  });

  // ── Summary Cards ──────────────────────────────────────────────────────────

  describe('Summary Cards', () => {
    it('renders 4 summary cards', () => {
      renderPayments();
      expect(screen.getAllByTestId(/^summary-card-\d+$/).length).toBe(4);
    });

    it('renders total revenue card', () => {
      renderPayments();
      expect(screen.getByText('coach.payments.total_revenue')).toBeTruthy();
    });

    it('renders completed payments card', () => {
      renderPayments();
      expect(screen.getByText('coach.payments.status_completed')).toBeTruthy();
    });

    it('renders pending payments card', () => {
      renderPayments();
      expect(screen.getByText('coach.payments.status_pending')).toBeTruthy();
    });

    it('renders total payments card', () => {
      renderPayments();
      expect(screen.getByText('coach.payments.total_payments')).toBeTruthy();
    });

    it('shows correct total revenue value', () => {
      mockTotalRevenue = 1500.50;
      renderPayments();
      expect(screen.getByTestId('summary-value-0').textContent).toBe('$1500.50');
    });

    it('shows correct completed count', () => {
      mockPayments = [
        mockPayment('1', 100, 'completed'),
        mockPayment('2', 200, 'completed'),
        mockPayment('3', 150, 'pending'),
      ];
      renderPayments();
      expect(screen.getByTestId('summary-value-1').textContent).toBe('2');
    });

    it('shows correct pending count', () => {
      mockPayments = [
        mockPayment('1', 100, 'completed'),
        mockPayment('2', 150, 'pending'),
        mockPayment('3', 200, 'pending'),
      ];
      renderPayments();
      expect(screen.getByTestId('summary-value-2').textContent).toBe('2');
    });

    it('shows loading indicator when loading', () => {
      mockIsLoading = true;
      renderPayments();
      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });
  });

  // ── Filter ─────────────────────────────────────────────────────────────────

  describe('Filter', () => {
    it('starts with all filter active', () => {
      renderPayments();
      expect(screen.getByTestId('active-filter').textContent).toBe('all');
    });

    it('switches to completed filter', () => {
      renderPayments();
      fireEvent.click(screen.getByTestId('filter-completed'));
      expect(screen.getByTestId('active-filter').textContent).toBe('completed');
    });

    it('switches to pending filter', () => {
      renderPayments();
      fireEvent.click(screen.getByTestId('filter-pending'));
      expect(screen.getByTestId('active-filter').textContent).toBe('pending');
    });

    it('resets page to 0 when filter changes', () => {
      renderPayments();
      fireEvent.click(screen.getByTestId('next-page'));
      fireEvent.click(screen.getByTestId('filter-completed'));
      expect(screen.getByTestId('current-page').textContent).toBe('0');
    });

    it('calls fetchPayments with correct status when filter changes', () => {
      renderPayments();
      fireEvent.click(screen.getByTestId('filter-completed'));
      expect(mockFetchPayments).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'completed', page: 1 })
      );
    });
  });

  // ── Pagination ─────────────────────────────────────────────────────────────

  describe('Pagination', () => {
    it('starts at page 0', () => {
      renderPayments();
      expect(screen.getByTestId('current-page').textContent).toBe('0');
    });

    it('advances to page 1 when next is clicked', () => {
      renderPayments();
      fireEvent.click(screen.getByTestId('next-page'));
      expect(screen.getByTestId('current-page').textContent).toBe('1');
    });

    it('calls fetchPayments with correct page number', () => {
      renderPayments();
      fireEvent.click(screen.getByTestId('next-page'));
      expect(mockFetchPayments).toHaveBeenCalledWith(
        expect.objectContaining({ page: 2 })
      );
    });

    it('resets to page 0 when rows per page changes', () => {
      renderPayments();
      fireEvent.click(screen.getByTestId('next-page'));
      fireEvent.change(screen.getByTestId('rows-select'), { target: { value: '20' } });
      expect(screen.getByTestId('current-page').textContent).toBe('0');
    });
  });

  // ── Payments Table ─────────────────────────────────────────────────────────

  describe('Payments Table', () => {
    it('renders payment rows when payments exist', () => {
      mockPayments = [mockPayment('1', 100), mockPayment('2', 200)];
      renderPayments();
      expect(screen.getByTestId('payment-row-1')).toBeTruthy();
      expect(screen.getByTestId('payment-row-2')).toBeTruthy();
    });

    it('renders empty table when no payments', () => {
      renderPayments();
      expect(screen.queryByTestId('payment-row-1')).toBeNull();
    });
  });

  // ── Store Calls ────────────────────────────────────────────────────────────

  describe('Store Calls', () => {
    it('calls fetchPayments on mount', () => {
      renderPayments();
      expect(mockFetchPayments).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1, limit: 10, status: 'all' })
      );
    });

    it('calls fetchPayments when filter changes', () => {
      renderPayments();
      fireEvent.click(screen.getByTestId('filter-pending'));
      expect(mockFetchPayments).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'pending' })
      );
    });
  });

});
