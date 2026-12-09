// Özellikler: her biri kendi küçük örneğiyle. En önemlisi (SLA) en büyük alanı alır.
const slaRows = [
    { label: 'Kritik', hours: 4 },
    { label: 'Yüksek', hours: 24 },
    { label: 'Normal', hours: 48 },
    { label: 'Düşük', hours: 72 },
];

const roles = [
    { name: 'Müşteri', text: 'Talep açar, yalnızca kendi taleplerini görür.' },
    { name: 'Destek uzmanı', text: 'Şirketin bütün taleplerini üstlenir ve yanıtlar.' },
    { name: 'Yönetici', text: 'Ekibi ve hesapları yönetir, talepleri atar.' },
];

const log = [
    { time: '09:14', text: 'Mert durumu İşlemde yaptı' },
    { time: '09:16', text: 'Mert iç not ekledi' },
    { time: '10:02', text: 'Selin talebi Mert’e atadı' },
];

export function FeatureGrid() {
    return (
        <div className="feat">
            <article className="feat-item feat-sla">
                <h3>Gecikmeler gözden kaçmaz</h3>
                <p>Her talebin önceliğine göre bir yanıt süresi olur. Süresi geçen talep otomatik olarak Kritik’e yükselir.</p>
                <ul className="feat-sla-rows">
                    {slaRows.map((row) => (
                        <li key={row.label}>
                            <span className="feat-sla-label">{row.label}</span>
                            <span className="feat-sla-bar"><span style={{ width: `${(row.hours / 72) * 100}%` }} /></span>
                            <span className="feat-sla-hours">{row.hours} saat</span>
                        </li>
                    ))}
                </ul>
            </article>

            <article className="feat-item feat-note">
                <h3>İç notlar içeride kalır</h3>
                <p>Ekip talebin altında birbirine not bırakır; müşteri bu notları görmez.</p>
                <div className="feat-note-sample" aria-hidden="true">
                    <b>Mert <span>iç not</span></b>
                    Depodan yeni ürün ayrıldı.
                </div>
            </article>

            <article className="feat-item">
                <h3>Herkes yalnızca işine yarayanı görür</h3>
                <dl className="feat-roles">
                    {roles.map((r) => (
                        <div key={r.name}>
                            <dt>{r.name}</dt>
                            <dd>{r.text}</dd>
                        </div>
                    ))}
                </dl>
            </article>

            <article className="feat-item">
                <h3>Her değişiklik kayıtlı</h3>
                <p>Kim, neyi, ne zaman değiştirdi; eski ve yeni değeriyle saklanır.</p>
                <ul className="feat-log" aria-label="Örnek değişiklik kaydı">
                    {log.map((l) => (
                        <li key={l.time}><time>{l.time}</time>{l.text}</li>
                    ))}
                </ul>
            </article>

            <p className="feat-footnote">
                Her şirketin talepleri, kullanıcıları ve yazışmaları ayrı tutulur; başka bir şirket bunlara erişemez.
            </p>
        </div>
    );
}
