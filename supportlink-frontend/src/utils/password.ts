// Geçici şifre önerisi: karıştırılması kolay karakterler (0/O, 1/l/I) yok,
// backend kuralına uyar (en az 8 karakter, en az bir harf ve bir rakam).
const LETTERS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';

function pick(chars: string, count: number): string[] {
    const values = crypto.getRandomValues(new Uint32Array(count));
    return Array.from(values, (v) => chars[v % chars.length]);
}

export function generateTemporaryPassword(length = 12): string {
    const chars = [...pick(LETTERS, length - 3), ...pick(DIGITS, 3)];
    // Rakamlar hep sonda olmasın
    const order = crypto.getRandomValues(new Uint32Array(chars.length));
    return chars
        .map((c, i) => ({ c, k: order[i] }))
        .sort((a, b) => a.k - b.k)
        .map((x) => x.c)
        .join('');
}
