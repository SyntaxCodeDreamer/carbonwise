import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const SESSION_KEY = "carbonwise_session_v3";

interface AuthContextType {
  isLoggedIn: boolean;
  authLoading: boolean;
  userName: string;
  email: string;
  setUserName: (name: string) => Promise<void>;
  logout: () => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType>({
  isLoggedIn: false,
  authLoading: true,
  userName: "",
  email: "",
  setUserName: async () => {},
  logout: () => {},
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserNameState] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(SESSION_KEY)
      .then((name) => {
        if (name && name.trim()) {
          setUserNameState(name.trim());
          setIsLoggedIn(true);
        }
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const setUserName = useCallback(async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    await AsyncStorage.setItem(SESSION_KEY, trimmed);
    setUserNameState(trimmed);
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    AsyncStorage.removeItem(SESSION_KEY);
    setUserNameState("");
    setIsLoggedIn(false);
  }, []);

  const login = useCallback(async (_email: string, _password: string) => {
    return { success: true };
  }, []);

  const register = useCallback(async (name: string, _email: string, _password: string) => {
    await setUserName(name);
    return { success: true };
  }, [setUserName]);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        authLoading,
        userName,
        email: "",
        setUserName,
        logout,
        login,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
