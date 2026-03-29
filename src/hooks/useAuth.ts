import { useState, useCallback, useEffect } from 'react';
import { authService } from '../services/authService';
import { useAppStore } from '../store/appStore';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { setUser, setAuthenticated, reset } = useAppStore();
  
  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    setLoading(true);
    setError(null);
    try {
      const userProfile = await authService.signUpWithEmail(email, password, displayName);
      setUser(userProfile);
      setAuthenticated(true);
      return userProfile;
    } catch (err: any) {
      setError(err.message || 'Failed to sign up');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setUser, setAuthenticated]);
  
  const signIn = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const userProfile = await authService.signInWithEmail(email, password);
      setUser(userProfile);
      setAuthenticated(true);
      return userProfile;
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setUser, setAuthenticated]);
  
  const signInWithGoogle = useCallback(async (idToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const userProfile = await authService.signInWithGoogle(idToken);
      setUser(userProfile);
      setAuthenticated(true);
      return userProfile;
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setUser, setAuthenticated]);
  
  const forgotPassword = useCallback(async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      await authService.forgotPassword(email);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);
  
  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authService.signOut();
      reset();
    } catch (err: any) {
      setError(err.message || 'Failed to sign out');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [reset]);
  
  useEffect(() => {
    const unsubscribe = authService.onAuthStateChange((user) => {
      if (user) {
        authService.getOrCreateUserProfile(user).then((profile) => {
          setUser(profile);
          setAuthenticated(true);
        });
      } else {
        setAuthenticated(false);
        setUser(null);
      }
    });
    
    return () => unsubscribe();
  }, [setUser, setAuthenticated]);
  
  return {
    signUp,
    signIn,
    signInWithGoogle,
    forgotPassword,
    logout,
    loading,
    error,
    setError,
  };
};
