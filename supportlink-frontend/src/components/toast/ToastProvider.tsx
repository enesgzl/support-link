import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ToastContext, type ToastTone } from './toastContext';

interface ToastItem {
    id: number;
    message: string;
    tone: ToastTone;
}

const VISIBLE_MS = 4200;
const MAX_TOASTS = 3;

// Ekranın altında beliren kısa bildirimler. Ekran okuyuculara canlı bölge olarak duyurulur.
export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const nextId = useRef(1);
    const timers = useRef(new Map<number, number>());

    const dismiss = useCallback((id: number) => {
        setToasts((list) => list.filter((t) => t.id !== id));
        const timer = timers.current.get(id);
        if (timer) window.clearTimeout(timer);
        timers.current.delete(id);
    }, []);

    const show = useCallback((message: string, tone: ToastTone = 'success') => {
        const id = nextId.current++;
        setToasts((list) => [...list, { id, message, tone }].slice(-MAX_TOASTS));
        timers.current.set(id, window.setTimeout(() => dismiss(id), VISIBLE_MS));
    }, [dismiss]);

    useEffect(() => {
        const pending = timers.current;
        return () => pending.forEach((timer) => window.clearTimeout(timer));
    }, []);

    const api = useMemo(() => ({ show }), [show]);

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="toast-region" role="status" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast toast-${t.tone}`}>
                        <span className="toast-dot" aria-hidden="true" />
                        <span className="toast-message">{t.message}</span>
                        <button type="button" className="toast-close" onClick={() => dismiss(t.id)} aria-label="Bildirimi kapat">
                            ×
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
