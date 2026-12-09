const dateTimeFormatter = new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'short',
    timeStyle: 'short',
});

// API'den gelen UTC tarihi kullanıcının yerel saatine çevirerek gösterir
export function formatDateTime(iso: string | null | undefined): string {
    if (!iso) return '—';
    return dateTimeFormatter.format(new Date(iso));
}

const relativeFormatter = new Intl.RelativeTimeFormat('tr-TR', { numeric: 'auto' });

const relativeSteps: [Intl.RelativeTimeFormatUnit, number][] = [
    ['minute', 60],
    ['hour', 24],
    ['day', 7],
];

// "az önce", "5 dakika önce", "dün", "3 gün önce"; bir haftadan eskiyse tarih
export function formatRelative(iso: string | null | undefined, now: number = Date.now()): string {
    if (!iso) return '—';
    const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
    if (Math.abs(seconds) < 60) return 'az önce';

    let value = seconds / 60;
    for (const [unit, size] of relativeSteps) {
        if (Math.abs(value) < size) return relativeFormatter.format(Math.round(value), unit);
        value /= size;
    }
    return dateTimeFormatter.format(new Date(iso));
}
