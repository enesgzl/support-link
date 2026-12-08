import type { AuthResponse } from '../api/types';

// Oturum bilgisi tarayıcıda saklanır. React dışındaki kod (axios interceptor) da buradan okur.
const SESSION_KEY = 'supportlink.session';
const LEGACY_TOKEN_KEY = 'token'; // Eski sürümden kalan anahtar

export type Session = AuthResponse;

export function isExpired(session: Session): boolean {
    return Date.parse(session.expiresAt) <= Date.now();
}

export function loadSession(): Session | null {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    try {
        const session = JSON.parse(raw) as Session;
        if (!session.token || isExpired(session)) {
            clearSession();
            return null;
        }
        return session;
    } catch {
        clearSession();
        return null;
    }
}

export function saveSession(session: Session): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.removeItem(LEGACY_TOKEN_KEY);
}

export function clearSession(): void {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
}
