// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import ProfileBasicInfo from './ProfileBasicInfo';

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('../../../theme/glowStripe', () => ({
  getGlowStripe: () => ({}),
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const t = (key) => key;

const defaultProps = {
  data: {},
  onChange: vi.fn(),
  accent: '#C6F135',
  isDark: true,
  isRTL: false,
  t,
};

const renderForm = (props = {}) =>
  render(<ProfileBasicInfo {...defaultProps} {...props} />);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ProfileBasicInfo', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderForm()).not.toThrow();
    });

    it('renders the section title', () => {
      renderForm();
      expect(screen.getByText('coach.profile.section_basic')).toBeTruthy();
    });

    it('renders all field labels', () => {
      renderForm();
      expect(screen.getByLabelText('coach.profile.field_fullname')).toBeTruthy();
      expect(screen.getByLabelText('coach.profile.field_bio')).toBeTruthy();
      expect(screen.getByLabelText('coach.profile.field_fitness_goal')).toBeTruthy();
      expect(screen.getByLabelText('coach.profile.field_age')).toBeTruthy();
      expect(screen.getByLabelText('coach.profile.field_phone')).toBeTruthy();
      expect(screen.getByText('coach.profile.field_gender')).toBeTruthy();
    });

    it('renders the bio placeholder', () => {
      renderForm();
      expect(screen.getByPlaceholderText('coach.profile.field_bio_hint')).toBeTruthy();
    });

    it('shows the bio character count helper text', () => {
      renderForm({ data: { bio: 'Hello there' } });
      expect(screen.getByText('11/1000')).toBeTruthy();
    });

    it('shows 0/1000 when bio is empty', () => {
      renderForm({ data: { bio: '' } });
      expect(screen.getByText('0/1000')).toBeTruthy();
    });

    it('pre-fills fields with the provided data', () => {
      renderForm({
        data: { fullName: 'John Doe', fitnessGoal: 'Weight Loss', phoneNumber: '0100000000', age: 30 },
      });
      expect(screen.getByDisplayValue('John Doe')).toBeTruthy();
      expect(screen.getByDisplayValue('Weight Loss')).toBeTruthy();
      expect(screen.getByDisplayValue('0100000000')).toBeTruthy();
      expect(screen.getByDisplayValue('30')).toBeTruthy();
    });
  });

  // ── Field Changes ──────────────────────────────────────────────────────────

  describe('Field Changes', () => {
    it('calls onChange with "fullName" when the name field changes', () => {
      const onChange = vi.fn();
      renderForm({ onChange });
      fireEvent.change(screen.getByLabelText('coach.profile.field_fullname'), { target: { value: 'Jane Doe' } });
      expect(onChange).toHaveBeenCalledWith('fullName', 'Jane Doe');
    });

    it('calls onChange with "bio" when the bio field changes', () => {
      const onChange = vi.fn();
      renderForm({ onChange });
      fireEvent.change(screen.getByLabelText('coach.profile.field_bio'), { target: { value: 'My bio' } });
      expect(onChange).toHaveBeenCalledWith('bio', 'My bio');
    });

    it('calls onChange with "fitnessGoal" when the fitness goal field changes', () => {
      const onChange = vi.fn();
      renderForm({ onChange });
      fireEvent.change(screen.getByLabelText('coach.profile.field_fitness_goal'), { target: { value: 'Endurance' } });
      expect(onChange).toHaveBeenCalledWith('fitnessGoal', 'Endurance');
    });

    it('calls onChange with "phoneNumber" when the phone field changes', () => {
      const onChange = vi.fn();
      renderForm({ onChange });
      fireEvent.change(screen.getByLabelText('coach.profile.field_phone'), { target: { value: '0111111111' } });
      expect(onChange).toHaveBeenCalledWith('phoneNumber', '0111111111');
    });

    it('calls onChange with "age" as a number when the age field changes', () => {
      const onChange = vi.fn();
      renderForm({ onChange });
      fireEvent.change(screen.getByLabelText('coach.profile.field_age'), { target: { value: '25' } });
      expect(onChange).toHaveBeenCalledWith('age', 25);
    });

    it('calls onChange with "age" as an empty string when the age field is cleared', () => {
      const onChange = vi.fn();
      renderForm({ data: { age: 25 }, onChange });
      fireEvent.change(screen.getByLabelText('coach.profile.field_age'), { target: { value: '' } });
      expect(onChange).toHaveBeenCalledWith('age', '');
    });
  });

  // ── Gender Select ──────────────────────────────────────────────────────────

  describe('Gender Select', () => {
    it('shows the dash placeholder option by default', () => {
      renderForm({ data: {} });
      expect(screen.getByText('—')).toBeTruthy();
    });

    it('calls onChange with "gender" when a gender option is selected', () => {
      const onChange = vi.fn();
      renderForm({ onChange });
      const select = screen.getByText('—');
      fireEvent.mouseDown(select);
      const listbox = screen.getByRole('listbox');
      fireEvent.click(within(listbox).getByText('Female'));
      expect(onChange).toHaveBeenCalledWith('gender', 'Female');
    });

    it('displays the currently selected gender', () => {
      renderForm({ data: { gender: 'Male' } });
      expect(screen.getByText('Male')).toBeTruthy();
    });
  });

});
