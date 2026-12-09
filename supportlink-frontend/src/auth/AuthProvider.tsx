import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setUnauthorizedHandler } from '../api/axiosInstance';
import { AuthContext, type AuthContextValue } from './authContext';
import { clearSession, loadSession, saveSession, type Session } from './session';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session | null>(() => loadSession());

    const signIn = useCallback((newSession: Session) => {
        saveSession(newSession);
        setSession(newSession);
    }, []);

    const signOut = useCallback(() => {
        clearSession();
        setSession(null);
    }, []);

    // API 401 döndürürse (token geçersiz/süresi dolmuş) oturumu kapat
    useEffect(() => {
        setUnauthorizedHandler(signOut);
        return () => setUnauthorizedHandler(null);
    }, [signOut]);

    // Token süresi dolduğu anda otomatik çıkış
    useEffect(() => {
        if (!session) return;
        const msLeft = Date.parse(session.expiresAt) - Date.now();
        const timer = window.setTimeout(signOut, Math.max(msLeft, 0));
        return () => window.clearTimeout(timer);
    }, [session, signOut]);

    const value = useMemo<AuthContextValue>(
        () => ({
            session,
            isAdmin: session?.role === 'Admin',
            isStaff: session?.role === 'Admin' || session?.role === 'Agent',
            signIn,
            signOut,
        }),
        [session, signIn, signOut],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
