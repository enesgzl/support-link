import { useEffect, useId, useRef, type ReactNode } from 'react';

interface DialogProps {
    open: boolean;
    title: string;
    onClose: () => void;
    // Karartılmış alana tıklamak pencereyi kapatsın mı (varsayılan: evet)
    closeOnBackdrop?: boolean;
    children: ReactNode;
}

// Tarayıcının yerel <dialog> öğesi: odak pencerede kalır, Esc ile kapanır, arka plan etkisizleşir.
// İçerik yalnızca açıkken çizilir; her açılışta form alanları sıfırdan başlar.
export function Dialog({ open, title, onClose, closeOnBackdrop = true, children }: DialogProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            className="dialog"
            aria-labelledby={titleId}
            onClose={onClose}
            onClick={(e) => { if (closeOnBackdrop && e.target === e.currentTarget) onClose(); }}
        >
            {open && (
                <div className="dialog-body">
                    <h2 id={titleId} className="dialog-title">{title}</h2>
                    {children}
                </div>
            )}
        </dialog>
    );
}
