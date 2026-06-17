import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { db, initDatabase, type User } from '../services/database';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AUTH_KEY = 'shopverse_current_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Initialize database and restore session
  useEffect(() => {
    initDatabase();
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as User;
        // Verify user still exists in DB
        const existing = db.getUserById(parsed.id);
        if (existing) {
          setUser(existing);
        } else {
          localStorage.removeItem(AUTH_KEY);
        }
      } catch {
        localStorage.removeItem(AUTH_KEY);
      }
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 600));

    const found = db.getUserByEmail(email);
    if (!found) {
      return { success: false, message: 'No account found with this email address.' };
    }
    if (found.password !== password) {
      return { success: false, message: 'Incorrect password. Please try again.' };
    }
    setUser(found);
    localStorage.setItem(AUTH_KEY, JSON.stringify(found));
    return { success: true, message: 'Login successful!' };
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 600));

    const existing = db.getUserByEmail(email);
    if (existing) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    const newUser: User = {
      id: 'user-' + Date.now(),
      name,
      email,
      password,
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    const users = db.getUsers();
    users.push(newUser);
    db.saveUsers(users);

    setUser(newUser);
    localStorage.setItem(AUTH_KEY, JSON.stringify(newUser));
    return { success: true, message: 'Account created successfully!' };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
