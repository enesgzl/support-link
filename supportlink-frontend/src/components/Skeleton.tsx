// Yüklenirken içeriğin yerini tutan gri bloklar (ekran okuyucudan gizli; yükleme durumu ayrıca duyurulur)
export function SkeletonRows({ rows = 4, label = 'Yükleniyor' }: { rows?: number; label?: string }) {
    return (
        <div className="sk-rows" aria-busy="true">
            <span className="sr-only">{label}...</span>
            {Array.from({ length: rows }, (_, i) => (
                <div key={i} className="sk-row" aria-hidden="true">
                    <span className="sk sk-line sk-w-60" />
                    <span className="sk sk-line sk-w-30" />
                </div>
            ))}
        </div>
    );
}

export function SkeletonBlock({ height = 120 }: { height?: number }) {
    return <div className="sk sk-block" style={{ height }} aria-hidden="true" />;
}
