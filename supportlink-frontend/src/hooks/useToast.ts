import { useContext } from 'react';
import { ToastContext, type ToastApi } from '../components/toast/toastContext';

export function useToast(): ToastApi {
    const api = useContext(ToastContext);
    if (!api) throw new Error('useToast, ToastProvider içinde kullanılmalı.');
    return api;
}
