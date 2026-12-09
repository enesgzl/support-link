import { createContext } from 'react';

export type ToastTone = 'success' | 'info' | 'error';

export interface ToastApi {
    // Kısa bilgi mesajı; birkaç saniye sonra kendiliğinden kaybolur
    show: (message: string, tone?: ToastTone) => void;
}

export const ToastContext = createContext<ToastApi | null>(null);
