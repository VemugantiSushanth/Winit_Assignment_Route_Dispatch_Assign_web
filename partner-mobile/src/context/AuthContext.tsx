import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

type Employee = {
  id: string;
  employee_id: string;
  full_name: string;
};

type AuthContextType = {
  employee: Employee | null;
  loading: boolean;
  signIn: (employee: Employee) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'partner_app_session';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load session from secure storage on boot
    const loadSession = async () => {
      try {
        const session = await SecureStore.getItemAsync(STORAGE_KEY);
        if (session) {
          setEmployee(JSON.parse(session));
        }
      } catch (e) {
        console.error('Failed to load session', e);
      } finally {
        setLoading(false);
      }
    };

    loadSession();
  }, []);

  const signIn = async (data: Employee) => {
    await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(data));
    setEmployee(data);
  };

  const signOut = async () => {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
    setEmployee(null);
  };

  return (
    <AuthContext.Provider value={{ employee, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
