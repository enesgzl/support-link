import { statusLabels, type TicketStatus } from '../../api/types';

const stages: TicketStatus[] = ['Open', 'InProgress', 'Resolved', 'Closed'];

const stageHints: Record<TicketStatus, string> = {
    Open: 'Talebiniz alındı',
    InProgress: 'Destek ekibi ilgileniyor',
    Resolved: 'Çözüm iletildi',
    Closed: 'Talep kapatıldı',
};

// Talebin hangi aşamada olduğunu gösteren adım çubuğu
export function TicketStages({ status }: { status: TicketStatus }) {
    const current = stages.indexOf(status);

    return (
        <ol className="stages" aria-label="Talep aşamaları">
            {stages.map((stage, i) => {
                const state = i < current ? 'done' : i === current ? 'current' : 'todo';
                return (
                    <li key={stage} className={`stage stage-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                        <span className="stage-dot" aria-hidden="true" />
                        <span className="stage-label">{statusLabels[stage]}</span>
                        <span className="stage-hint">{stageHints[stage]}</span>
                    </li>
                );
            })}
        </ol>
    );
}
