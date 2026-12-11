import { useEffect, useState } from 'react';
import type { AssigneeDto } from '../api/types';
import { getAssignees } from '../api/usersApi';

// Talep atanabilecek destek ekibi. Yüklenemezse boş kalır; sayfa yine çalışır.
export function useAssignees(): AssigneeDto[] {
    const [assignees, setAssignees] = useState<AssigneeDto[]>([]);

    useEffect(() => {
        let cancelled = false;
        getAssignees()
            .then((list) => { if (!cancelled) setAssignees(list); })
            .catch(() => { /* Atama kutusu yalnızca mevcut sorumluyu gösterir */ });
        return () => { cancelled = true; };
    }, []);

    return assignees;
}
