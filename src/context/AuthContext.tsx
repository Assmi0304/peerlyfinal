import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { 
  AuthUser, 
  AuthSession, 
  AuthStatus, 
  LoginCredentials, 
  SignupPayload, 
  AuthResponse 
} from '../types';
import { authService } from '../services/authService';
import { authRepository } from '../repositories/authRepository';

export interface AuthContextValue {
  user: AuthUser | null;
  session: AuthSession | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  signup: (payload: SignupPayload) => Promise<AuthResponse>;
  logout: () => void;
  demoLogin: (identifier: string) => Promise<AuthResponse>;
  updateUserSession: (user: AuthUser) => void;
  authenticateOnboardingUser: (userOverrides: Partial<AuthUser>) => Promise<AuthUser>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  // Restore session on mount
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        if (isMounted) {
          if (currentUser) {
            setUser(currentUser);
            setStatus('authenticated');
          } else {
            setUser(null);
            setStatus('unauthenticated');
          }
        }
      } catch (err) {
        if (isMounted) {
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const login = useCallback(async (credentials: LoginCredentials): Promise<AuthResponse> => {
    setError(null);
    setStatus('loading');

    try {
      const response = await authService.login(credentials);
      if (response.success && response.user && response.session) {
        setUser(response.user);
        setSession(response.session);
        setStatus('authenticated');
        return response;
      } else {
        setStatus('unauthenticated');
        setError(response.error || 'Authentication failed. Please verify credentials.');
        return response;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred during login.';
      setError(msg);
      setStatus('unauthenticated');
      return { success: false, error: msg };
    }
  }, []);

  const demoLogin = useCallback(async (identifier: string): Promise<AuthResponse> => {
    return login({ identifier, password: 'demo-password-2026' });
  }, [login]);

  const signup = useCallback(async (payload: SignupPayload): Promise<AuthResponse> => {
    setError(null);
    setStatus('loading');

    try {
      const response = await authService.signup(payload);
      if (response.success && response.user && response.session) {
        setUser(response.user);
        setSession(response.session);
        setStatus('authenticated');
        return response;
      } else {
        setStatus('unauthenticated');
        setError(response.error || 'Account creation failed.');
        return response;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred during registration.';
      setError(msg);
      setStatus('unauthenticated');
      return { success: false, error: msg };
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setSession(null);
    setStatus('unauthenticated');
    setError(null);
  }, []);

  const updateUserSession = useCallback((updatedUser: AuthUser) => {
    setUser(updatedUser);
    const newSession: AuthSession = {
      userId: updatedUser.id,
      token: `token-${Date.now()}`,
      authenticated: true,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
    };
    setSession(newSession);
    setStatus('authenticated');
    try {
      authRepository.saveSession(newSession);
      authRepository.saveUser(updatedUser);
    } catch {
      // safe fallback
    }
  }, []);

  const authenticateOnboardingUser = useCallback(async (userOverrides: Partial<AuthUser>): Promise<AuthUser> => {
    const baseUser: AuthUser = user || {
      id: `usr-${Date.now().toString(36)}`,
      email: 'student.verified@psit.edu.in',
      fullName: userOverrides.fullName || 'Assmi Singh',
      collegeId: 'psit-kanpur',
      collegeName: userOverrides.collegeName || 'PSIT Kanpur, Dr. A.P.J. Abdul Kalam Technical University',
      universityId: 'aktu-lucknow',
      universityName: 'Dr. A.P.J. Abdul Kalam Technical University',
      collegeRollNumber: userOverrides.collegeRollNumber || '2101640100088',
      universityRollNumber: userOverrides.universityRollNumber || 'AKTU-2101640100088',
      avatarSeed: userOverrides.avatarSeed || 'assmi-singh',
      status: 'active',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    const mergedUser: AuthUser = {
      ...baseUser,
      ...userOverrides,
      status: 'active',
      lastLoginAt: new Date().toISOString(),
    };

    updateUserSession(mergedUser);
    return mergedUser;
  }, [user, updateUserSession]);

  const value: AuthContextValue = {
    user,
    session,
    status,
    isAuthenticated: status === 'authenticated' && user !== null,
    isLoading: status === 'loading',
    error,
    login,
    signup,
    logout,
    demoLogin,
    updateUserSession,
    authenticateOnboardingUser,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
