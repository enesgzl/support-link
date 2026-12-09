import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { getErrorMessage } from '../api/errors';
import { getComments, getTicket } from '../api/ticketsApi';
import type { TicketCommentDto, TicketDto } from '../api/types';

// Bilet + yazışmayı birlikte yükler (panel ve portal detay sayfaları ortak kullanır).
// Bilet yoksa ya da kullanıcının erişimi yoksa API 404 döner: notFound = true.
export function useTicketWithComments(id: string) {
    const [ticket, setTicket] = useState<TicketDto | null>(null);
    const [comments, setComments] = useState<TicketCommentDto[]>([]);
    // Hangi bilet için yükleme tamamlandı (id değişince yeniden "yükleniyor" olur)
    const [loadedId, setLoadedId] = useState<string | null>(null);
    const [notFound, setNotFound] = useState(false);
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
        let cancelled = false;
        Promise.all([getTicket(id), getComments(id)])
            .then(([t, c]) => {
                if (cancelled) return;
                setTicket(t);
                setComments(c);
                setNotFound(false);
                setLoadError('');
                setLoadedId(id);
            })
            .catch((err) => {
                if (cancelled) return;
                if (axios.isAxiosError(err) && (err.response?.status === 404 || err.response?.status === 400)) {
                    setNotFound(true);
                } else {
                    setLoadError(getErrorMessage(err, 'Talep yüklenemedi.'));
                }
                setLoadedId(id);
            });
        return () => { cancelled = true; };
    }, [id]);

    // İşlem sonrası yeniden yükleme (yorum, durum değişikliği vb.)
    const reload = useCallback(async () => {
        const [t, c] = await Promise.all([getTicket(id), getComments(id)]);
        setTicket(t);
        setComments(c);
    }, [id]);

    return { ticket, comments, loading: loadedId !== id, notFound, loadError, reload };
}
