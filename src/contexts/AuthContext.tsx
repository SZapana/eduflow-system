import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { DEMO_CREDENTIALS, ROLE_ACCESS } from '@/lib/config';

export interface User {
  id: string;
  username: string;
  role: string;
  fullName: string;
  email: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasAccess: (module: string) => boolean;
  hasRole: (roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem('edugesion_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('edugesion_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Find matching demo credentials
    const credential = DEMO_CREDENTIALS.find(
      c => c.username.toLowerCase() === username.toLowerCase() && c.password === password
    );
    
    if (!credential) {
      setIsLoading(false);
      return { success: false, error: 'Usuario o contraseña incorrectos' };
    }
    
    // Create user object
    const newUser: User = {
      id: `user-${credential.role.toLowerCase()}-001`,
      username: credential.username,
      role: credential.role,
      fullName: getRoleFullName(credential.role),
      email: `${credential.username}@edugesion.edu.pe`,
    };
    
    setUser(newUser);
    localStorage.setItem('edugesion_user', JSON.stringify(newUser));
    setIsLoading(false);
    
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('edugesion_user');
  };

  const hasAccess = (module: string): boolean => {
    if (!user) return false;
    const roleAccess = ROLE_ACCESS[user.role as keyof typeof ROLE_ACCESS];
    return roleAccess?.modules.includes(module) ?? false;
  };

  const hasRole = (roles: string[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        hasAccess,
        hasRole,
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

function getRoleFullName(role: string): string {
  const names: Record<string, string> = {
    ADMIN: 'Administrador del Sistema',
    SECRETARIA: 'María García López',
    DOCENTE: 'Prof. Carlos Mendoza',
    TESORERIA: 'Ana Rodríguez Silva',
    APODERADO: 'José Pérez Vásquez',
    ESTUDIANTE: 'Luis Pérez García',
  };
  return names[role] || 'Usuario';
}
