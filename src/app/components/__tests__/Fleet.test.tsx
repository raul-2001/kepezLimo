import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Fleet } from '../Fleet';

// Mock QuoteModal
vi.mock('../QuoteModal', () => ({
  QuoteModal: ({ isOpen, onClose }: any) => 
    isOpen ? <div data-testid="quote-modal" onClick={onClose}>Quote Modal</div> : null,
}));

// Mock AddressAutocomplete
vi.mock('../AddressAutocomplete', () => ({
  AddressAutocomplete: ({ value, onChange, placeholder }: any) => (
    <input
      data-testid="address-autocomplete"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  ),
}));

describe('Fleet Component', () => {
  it('renders fleet section with header', () => {
    render(<Fleet />);
    expect(screen.getByText(/compare our fleet/i)).toBeInTheDocument();
    expect(screen.getByText(/choose the perfect vehicle for your journey/i)).toBeInTheDocument();
  });

  it('displays all three vehicle types', () => {
    render(<Fleet />);
    expect(screen.getByText(/luxury sedan/i)).toBeInTheDocument();
    expect(screen.getByText(/luxury suv/i)).toBeInTheDocument();
    expect(screen.getByText(/sprinter van/i)).toBeInTheDocument();
  });

  it('shows vehicle specifications', () => {
    render(<Fleet />);
    
    // Check for passengers label
    expect(screen.getAllByText(/passengers/i).length).toBeGreaterThan(0);
    
    // Check for luggage label
    expect(screen.getAllByText(/luggage/i).length).toBeGreaterThan(0);
  });

  it('displays vehicle features', () => {
    render(<Fleet />);
    
    // Common features that should appear
    expect(screen.getAllByText(/wi-fi/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/water/i).length).toBeGreaterThan(0);
  });

  it('renders filter form with date and time inputs', () => {
    render(<Fleet />);
    
    const dateInput = screen.getByDisplayValue('');
    expect(dateInput).toHaveAttribute('type', 'date');
    
    const timeInputs = screen.getAllByDisplayValue('');
    const timeInput = timeInputs.find(input => input.getAttribute('type') === 'time');
    expect(timeInput).toBeDefined();
  });

  it('renders address autocomplete', () => {
    render(<Fleet />);
    expect(screen.getByTestId('address-autocomplete')).toBeInTheDocument();
  });

  it('shows select vehicle buttons for each vehicle', () => {
    render(<Fleet />);
    const selectButtons = screen.getAllByRole('button', { name: /select vehicle/i });
    expect(selectButtons).toHaveLength(3);
  });

  it('opens quote modal when vehicle is selected', () => {
    render(<Fleet />);
    
    const selectButtons = screen.getAllByRole('button', { name: /select vehicle/i });
    fireEvent.click(selectButtons[0]);
    
    expect(screen.getByTestId('quote-modal')).toBeInTheDocument();
  });

  it('displays company stats section', () => {
    render(<Fleet />);
    
    expect(screen.getByText(/100%/i)).toBeInTheDocument();
    expect(screen.getByText(/licensed & insured/i)).toBeInTheDocument();
    expect(screen.getByText(/24\/7/i)).toBeInTheDocument();
    expect(screen.getByText(/available service/i)).toBeInTheDocument();
  });

  it('highlights selected vehicle', () => {
    render(<Fleet />);
    
    const selectButtons = screen.getAllByRole('button', { name: /select vehicle/i });
    fireEvent.click(selectButtons[0]);
    
    // Check if SELECTED badge appears
    expect(screen.getByText(/selected/i)).toBeInTheDocument();
  });
});
