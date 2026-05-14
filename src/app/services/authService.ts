// Supabase Auth Service
// Handles user authentication and session management

import { apiEndpoint, env } from '../../lib/env';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role?: 'admin' | 'user';
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  error?: string;
  code?: string;
  requiresVerification?: boolean;
}

// --- Input Validation ---
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function validateEmail(email: string): string | null {
  if (!email || email.trim().length === 0) return 'Email is required';
  if (!EMAIL_REGEX.test(email)) return 'Valid email address is required';
  if (email.length > 254) return 'Email address is too long';
  return null;
}

function validatePassword(password: string): string | null {
  if (!password) return 'Password is required';
  if (password.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  if (password.length > 128) return 'Password is too long';
  return null;
}

function validateName(name: string): string | null {
  if (!name || name.trim().length === 0) return 'Name is required';
  if (name.length > 100) return 'Name is too long';
  return null;
}

// --- Auth Functions ---

export const signUp = async (
  email: string,
  password: string,
  name: string,
  phone?: string
): Promise<AuthResponse> => {
  const emailError = validateEmail(email);
  if (emailError) return { success: false, error: emailError };

  const passwordError = validatePassword(password);
  if (passwordError) return { success: false, error: passwordError };

  const nameError = validateName(name);
  if (nameError) return { success: false, error: nameError };

  if (phone && phone.length > 20) return { success: false, error: 'Phone number is too long' };

  try {
    const response = await fetch(`${apiEndpoint}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.supabase.anonKey}`,
      },
      body: JSON.stringify({ email, password, name, phone }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to sign up' };
    }

    return { success: true, user: data.user, accessToken: data.accessToken };

  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};

export const signIn = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  const emailError = validateEmail(email);
  if (emailError) return { success: false, error: emailError };

  if (!password) return { success: false, error: 'Password is required' };

  try {
    const response = await fetch(`${apiEndpoint}/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.supabase.anonKey}`,
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Failed to sign in',
        code: data.code,
        requiresVerification: data.requiresVerification,
      };
    }

    return {
      success: true,
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      expiresAt: data.expiresAt,
    };

  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};

export const signOut = async (accessToken: string): Promise<{ success: boolean; error?: string }> => {
  try {
    await fetch(`${apiEndpoint}/auth/signout`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });
    return { success: true };
  } catch {
    return { success: true }; // Client clears token regardless
  }
};

export const getSession = async (): Promise<AuthResponse> => {
  try {
    const response = await fetch(`${apiEndpoint}/auth/session`, {
      headers: { 'Authorization': `Bearer ${env.supabase.anonKey}` },
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'No active session' };
    }

    return { success: true, user: data.user, accessToken: data.accessToken };

  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};

export const getUserProfile = async (accessToken: string): Promise<AuthResponse> => {
  if (!accessToken) return { success: false, error: 'Access token is required' };

  try {
    const response = await fetch(`${apiEndpoint}/auth/profile`, {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to get profile' };
    }

    return { success: true, user: data.user };

  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};
