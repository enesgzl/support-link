import type { AssigneeDto, TicketDto } from '../api/types';

interface AssigneeSelectProps {
    ticket: TicketDto;
    assignees: AssigneeDto[];
    disabled: boolean;
    label: string;
    onChange: (userId: string) => void;
}

// Talebin sorumlusunu seçme kutusu (talep listesi ve detay sayfası ortak kullanır)
export function AssigneeSelect({ ticket, assignees, disabled, label, onChange }: AssigneeSelectProps) {
    const current = ticket.assignedToUserId;
    const options = assignees.filter((u) => u.isActive || u.id === current);
    // Mevcut sorumlu listede yoksa (ör. liste yüklenemedi) yine de adıyla görünsün
    const missing = current !== null && !options.some((u) => u.id === current);

    return (
        <select className="select-field select-sm" aria-label={label} value={current ?? ''} disabled={disabled}
            onChange={(e) => onChange(e.target.value)}>
            <option value="">Atanmamış</option>
            {missing && <option value={current}>{ticket.assignedToUsername ?? 'Atanmış'}</option>}
            {options.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
        </select>
    );
}
