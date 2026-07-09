// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import ChipInput from './ChipInput';

// ─── Helper ───────────────────────────────────────────────────────────────────

const defaultProps = {
  label: 'Allergies',
  value: [],
  onChange: vi.fn(),
  placeholder: 'Add an allergy…',
  accent: '#C6F135',
  isDark: true,
  isRTL: false,
};

const renderInput = (props = {}) =>
  render(<ChipInput {...defaultProps} {...props} />);

const getTextInput = () => screen.getByPlaceholderText('Add an allergy…');

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ChipInput', () => {

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderInput()).not.toThrow();
    });

    it('renders the label', () => {
      renderInput({ label: 'Allergies' });
      expect(screen.getByText('Allergies')).toBeTruthy();
    });

    it('renders the input with the correct placeholder', () => {
      renderInput({ placeholder: 'Add an allergy…' });
      expect(getTextInput()).toBeTruthy();
    });

    it('renders the "Press Enter to add" hint', () => {
      renderInput();
      expect(screen.getByText('Press Enter to add')).toBeTruthy();
    });

    it('renders existing chips from the value prop', () => {
      renderInput({ value: ['Peanuts', 'Shellfish'] });
      expect(screen.getByText('Peanuts')).toBeTruthy();
      expect(screen.getByText('Shellfish')).toBeTruthy();
    });

    it('renders no chips when value is empty', () => {
      renderInput({ value: [] });
      expect(document.querySelectorAll('.MuiChip-root').length).toBe(0);
    });
  });

  // ── Adding Chips ───────────────────────────────────────────────────────────

  describe('Adding Chips', () => {
    it('calls onChange with the new chip appended when Enter is pressed', () => {
      const onChange = vi.fn();
      renderInput({ value: ['Peanuts'], onChange });
      const input = getTextInput();
      fireEvent.change(input, { target: { value: 'Shellfish' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).toHaveBeenCalledWith(['Peanuts', 'Shellfish']);
    });

    it('trims whitespace from the new chip value', () => {
      const onChange = vi.fn();
      renderInput({ value: [], onChange });
      const input = getTextInput();
      fireEvent.change(input, { target: { value: '  Dairy  ' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).toHaveBeenCalledWith(['Dairy']);
    });

    it('adds a chip when a comma is typed', () => {
      const onChange = vi.fn();
      renderInput({ value: [], onChange });
      const input = getTextInput();
      fireEvent.change(input, { target: { value: 'Gluten' } });
      fireEvent.keyDown(input, { key: ',' });
      expect(onChange).toHaveBeenCalledWith(['Gluten']);
    });

    it('strips a trailing comma from the chip value', () => {
      const onChange = vi.fn();
      renderInput({ value: [], onChange });
      const input = getTextInput();
      fireEvent.change(input, { target: { value: 'Gluten,' } });
      fireEvent.keyDown(input, { key: ',' });
      expect(onChange).toHaveBeenCalledWith(['Gluten']);
    });

    it('does not call onChange when Enter is pressed with empty input', () => {
      const onChange = vi.fn();
      renderInput({ value: ['Peanuts'], onChange });
      const input = getTextInput();
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
    });

    it('does not call onChange when input is only whitespace', () => {
      const onChange = vi.fn();
      renderInput({ value: [], onChange });
      const input = getTextInput();
      fireEvent.change(input, { target: { value: '   ' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
    });

    it('does not add a duplicate chip that already exists in value', () => {
      const onChange = vi.fn();
      renderInput({ value: ['Peanuts'], onChange });
      const input = getTextInput();
      fireEvent.change(input, { target: { value: 'Peanuts' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  // ── Removing Chips ─────────────────────────────────────────────────────────

  describe('Removing Chips', () => {
    it('calls onChange without the deleted chip when its delete icon is clicked', () => {
      const onChange = vi.fn();
      renderInput({ value: ['Peanuts', 'Shellfish'], onChange });
      const chip = screen.getByText('Peanuts').closest('.MuiChip-root');
      const deleteIcon = chip.querySelector('.MuiChip-deleteIcon');
      fireEvent.click(deleteIcon);
      expect(onChange).toHaveBeenCalledWith(['Shellfish']);
    });

    it('removes the last chip when Backspace is pressed with empty input', () => {
      const onChange = vi.fn();
      renderInput({ value: ['Peanuts', 'Shellfish'], onChange });
      const input = getTextInput();
      fireEvent.keyDown(input, { key: 'Backspace' });
      expect(onChange).toHaveBeenCalledWith(['Peanuts']);
    });

    it('does not remove a chip on Backspace when the input has text', () => {
      const onChange = vi.fn();
      renderInput({ value: ['Peanuts'], onChange });
      const input = getTextInput();
      fireEvent.change(input, { target: { value: 'Some text' } });
      fireEvent.keyDown(input, { key: 'Backspace' });
      expect(onChange).not.toHaveBeenCalled();
    });

    it('does nothing on Backspace when there are no chips and input is empty', () => {
      const onChange = vi.fn();
      renderInput({ value: [], onChange });
      const input = getTextInput();
      fireEvent.keyDown(input, { key: 'Backspace' });
      expect(onChange).not.toHaveBeenCalled();
    });
  });

});
