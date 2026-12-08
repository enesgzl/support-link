import axios from 'axios';
import { loadSession } from '../auth/session';

// API adresi ortam değişkeninden okunur (.env.development -> VITE_API_URL)
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5088/api',
    headers: { 'Content-Type': 'application/json' },
});

// Oturum geçersiz olduğunda (401) çağrılacak fonksiyon; AuthProvider tarafından kaydedilir.
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
    onUnauthorized = handler;
}

// Her isteğe geçerli oturumun token'ını ekle
api.interceptors.request.use((config) => {
    const session = loadSession();
    if (session) {
        config.headers.Authorization = `Bearer ${session.token}`;
    }
    return config;
});

// 401: token süresi dolmuş veya geçersiz -> oturumu kapat (ProtectedRoute /login'e yönlendirir).
// Login/Register'ın kendi 401'i (yanlış şifre) bu kapsamda değildir; formda gösterilir.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isAuthEndpoint = String(error.config?.url ?? '').toLowerCase().startsWith('/auth/');
        if (axios.isAxiosError(error) && error.response?.status === 401 && !isAuthEndpoint) {
            onUnauthorized?.();
        }
        return Promise.reject(error);
    },
);

export default api;
