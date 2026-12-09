import type { KeyboardEvent } from 'react';

export type Audience = 'customer' | 'business';

const options: { value: Audience; label: string }[] = [
    { value: 'customer', label: 'Destek almak istiyorum' },
    { value: 'business', label: 'Destek vermek istiyorum' },
];

// Hero'daki iki kapı. Erişilebilir sekme listesi: ok tuşlarıyla geçilir; seçili sekmenin
// arkasındaki zemin kayarak yer değiştirir.
export function AudienceSwitch({ value, onChange }: { value: Audience; onChange: (next: Audience) => void }) {
    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const next = value === 'customer' ? 'business' : 'customer';
        onChange(next);
        document.getElementById(`audience-${next}`)?.focus();
    };

    return (
        <div className={`aud-switch is-${value}`} role="tablist" aria-label="Kim olduğunuzu seçin" onKeyDown={handleKeyDown}>
            <span className="aud-thumb" aria-hidden="true" />
            {options.map((o) => (
                <button
                    key={o.value}
                    id={`audience-${o.value}`}
                    type="button"
                    role="tab"
                    aria-selected={value === o.value}
                    aria-controls="hero-panel"
                    tabIndex={value === o.value ? 0 : -1}
                    className="aud-option"
                    onClick={() => onChange(o.value)}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}
