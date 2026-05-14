import { describe, it, expect } from 'vitest';
import { COMPANY_CONFIG } from '../company';

describe('Company Configuration', () => {
  it('has all required configuration fields', () => {
    expect(COMPANY_CONFIG).toHaveProperty('name');
    expect(COMPANY_CONFIG).toHaveProperty('phone');
    expect(COMPANY_CONFIG).toHaveProperty('email');
  });

  it('has valid company name', () => {
    expect(COMPANY_CONFIG.name).toBeTruthy();
    expect(typeof COMPANY_CONFIG.name).toBe('string');
    expect(COMPANY_CONFIG.name.length).toBeGreaterThan(0);
  });

  it('has valid phone number format', () => {
    expect(COMPANY_CONFIG.phone).toBeTruthy();
    expect(typeof COMPANY_CONFIG.phone).toBe('string');
    // Should match phone pattern like (XXX) XXX-XXXX
    expect(COMPANY_CONFIG.phone).toMatch(/^\(\d{3}\)\s\d{3}-\d{4}$/);
  });

  it('has valid email address', () => {
    expect(COMPANY_CONFIG.email).toBeTruthy();
    expect(typeof COMPANY_CONFIG.email).toBe('string');
    // Basic email validation
    expect(COMPANY_CONFIG.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });
});
