import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, signIn as authSignIn, signUp as authSignUp, signOut as authSignOut } from '../services/authService';

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string; code?: string; requiresVerification?: boolean }>;
  signUp: (email: string, password: string, name: string, phone?: string) => Promise<{ success: boolean; error?: string; user?: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      // Check localStorage for saved session
      const savedToken = localStorage.getItem('accessToken');
      const savedUser = localStorage.getItem('user');

      if (savedToken && savedUser) {
        setAccessToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await authSignIn(email, password);
      
      if (response.success && response.user && response.accessToken) {
        setUser(response.user);
        setAccessToken(response.accessToken);
        
        // Save to localStorage (including refresh token and expiration)
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        if (response.refreshToken) {
          localStorage.setItem('refreshToken', response.refreshToken);
        }
        if (response.expiresAt) {
          localStorage.setItem('expiresAt', response.expiresAt.toString());
        }
        
        return { success: true };
      }
      
      return { 
        success: false, 
        error: response.error,
        code: response.code,
        requiresVerification: response.requiresVerification
      };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  };

  const signUp = async (email: string, password: string, name: string, phone?: string) => {
    try {
      const response = await authSignUp(email, password, name, phone || '');
      
      // Sign up successful but requires email verification (no accessToken yet)
      if (response.success && response.user) {
        console.log('✅ Sign up successful, email verification required');
        return { success: true, user: response.user };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Network error. Please check your connection.' 
      };
    }
  };

  const signOut = async () => {
    try {
      if (accessToken) {
        const result = await authSignOut(accessToken);
        if (result.success) {
          console.log('✅ Server sign out successful');
        }
      }
    } catch (error) {
      // Don't log as error - sign out issues are non-critical
      console.log('ℹ️ Sign out from server skipped (continuing with client-side logout)');
    } finally {
      // Always clear client-side state regardless of server response
      console.log('🧹 Clearing client-side authentication state');
      setUser(null);
      setAccessToken(null);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('expiresAt');
      localStorage.removeItem('user');
      console.log('✅ Client-side sign out complete');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Optional: Safe hook that doesn't throw
export function useAuthSafe() {
  const context = useContext(AuthContext);
  return context;
}