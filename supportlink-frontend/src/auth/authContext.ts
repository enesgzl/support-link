import { createContext } from 'react';
import type { Session } from './session';

export interface AuthContextValue {
    session: Session | null;
    isAdmin: boolean;
    // Destek ekibi (Admin veya Agent)
    isStaff: boolean;
    signIn: (session: Session) => void;
    signOut: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
