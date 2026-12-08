const dateTimeFormatter = new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'short',
    timeStyle: 'short',
});

// API'den gelen UTC tarihi kullanıcının yerel saatine çevirerek gösterir
export function formatDateTime(iso: string | null | undefined): string {
    if (!iso) return '—';
    return dateTimeFormatter.format(new Date(iso));
}
