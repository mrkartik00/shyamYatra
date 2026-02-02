import { createContext, useContext, useEffect, useState } from 'react';
import { User as FirebaseUser, onAuthStateChanged, ConfirmationResult } from 'firebase/auth';
import { auth, setupRecaptcha, sendOTP as firebaseSendOTP, verifyOTP as firebaseVerifyOTP, signOut as firebaseSignOut } from '@/lib/firebase';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  sendOTP: (phone: string) => Promise<void>;
  verifyOTP: (otp: string) => Promise<FirebaseUser>;
  signOut: () => Promise<void>;
  isAdmin: boolean;
  confirmationResult: ConfirmationResult | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_PHONE = '+919649098116';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsAdmin(firebaseUser?.phoneNumber === ADMIN_PHONE);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const sendOTP = async (phone: string) => {
    try {
      setupRecaptcha('recaptcha-container');
      const result = await firebaseSendOTP(phone);
      setConfirmationResult(result);
    } catch (error) {
      console.error('Error sending OTP:', error);
      throw error;
    }
  };

  const verifyOTP = async (otp: string) => {
    if (!confirmationResult) {
      throw new Error('No confirmation result available');
    }
    
    try {
      const firebaseUser = await firebaseVerifyOTP(confirmationResult, otp);
      setUser(firebaseUser);
      setIsAdmin(firebaseUser.phoneNumber === ADMIN_PHONE);
      setConfirmationResult(null);
      return firebaseUser;
    } catch (error) {
      console.error('Error verifying OTP:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut();
      setUser(null);
      setIsAdmin(false);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const value = {
    user,
    loading,
    sendOTP,
    verifyOTP,
    signOut,
    isAdmin,
    confirmationResult
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
