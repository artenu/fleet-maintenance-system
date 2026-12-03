import { createContext } from "react";
import { type AuthTokenResponse, type AuthUser } from "@/types/auth/auth";

export interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  setAuthSession: (response: AuthTokenResponse) => void;
  clearAuthSession: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
