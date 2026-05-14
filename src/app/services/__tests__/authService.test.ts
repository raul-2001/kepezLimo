import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as authService from '../authService';

// Mock fetch
global.fetch = vi.fn();

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('signUp', () => {
    it('successfully creates a new user account', async () => {
      const mockResponse = {
        success: true,
        user: { id: '123', email: 'test@example.com' },
        accessToken: 'mock-token',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await authService.signUp({
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        phone: '1234567890',
      });

      expect(result.success).toBe(true);
      expect(result.user).toBeDefined();
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/signup'),
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
      );
    });

    it('handles signup errors', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Email already exists' }),
      });

      const result = await authService.signUp({
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        phone: '1234567890',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Email already exists');
    });
  });

  describe('signIn', () => {
    it('successfully signs in a user', async () => {
      const mockResponse = {
        success: true,
        user: { id: '123', email: 'test@example.com' },
        accessToken: 'mock-token',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await authService.signIn({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result.success).toBe(true);
      expect(result.user).toBeDefined();
      expect(result.accessToken).toBe('mock-token');
    });

    it('handles invalid credentials', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Invalid credentials' }),
      });

      const result = await authService.signIn({
        email: 'test@example.com',
        password: 'wrongpassword',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });
  });

  describe('signOut', () => {
    it('successfully signs out a user', async () => {
      localStorage.setItem('access_token', 'mock-token');

      await authService.signOut();

      expect(localStorage.getItem('access_token')).toBeNull();
    });
  });

  describe('getCurrentUser', () => {
    it('returns null when no user is signed in', async () => {
      const user = await authService.getCurrentUser();
      expect(user).toBeNull();
    });

    it('fetches current user when token exists', async () => {
      localStorage.setItem('access_token', 'mock-token');

      const mockUser = { id: '123', email: 'test@example.com' };
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ user: mockUser }),
      });

      const user = await authService.getCurrentUser();
      expect(user).toEqual(mockUser);
    });
  });
});
