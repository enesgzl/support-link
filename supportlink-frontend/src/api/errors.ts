import axios from 'axios';
import type { ProblemDetails } from './types';

// Backend'in döndürdüğü hatayı kullanıcıya gösterilecek metne çevirir.
export function getErrorMessage(error: unknown, fallback = 'Beklenmeyen bir hata oluştu.'): string {
    if (!axios.isAxiosError(error)) return fallback;

    if (!error.response) return 'Sunucuya ulaşılamıyor. Bağlantınızı kontrol edin.';

    const { status } = error.response;
    if (status === 429) return 'Çok fazla deneme yaptınız. Lütfen bir dakika sonra tekrar deneyin.';
    if (status === 403) return 'Bu işlem için yetkiniz yok.';

    const data = error.response.data as ProblemDetails | undefined;

    // Doğrulama hataları: her alanın mesajını ayrı satırda göster
    if (data?.errors) {
        const messages = Array.isArray(data.errors)
            ? data.errors.map((e) => e.errorMessage)
            : Object.values(data.errors).flat();
        if (messages.length > 0) return [...new Set(messages)].join('\n');
    }

    return data?.detail ?? data?.title ?? fallback;
}
