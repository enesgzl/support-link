import type { Audience } from './AudienceSwitch';

// Hero'daki örnek talep, bir bilet koçanı gibi: solda delikli çizgiyle ayrılan talep numarası.
// Seçilen tarafa göre aynı talebin müşteri ya da destek ekibi görünümü gösterilir.
export function HeroTicket({ audience }: { audience: Audience }) {
    return (
        <figure className="tk" aria-label={audience === 'customer'
            ? 'Örnek talebin müşteriye görünümü'
            : 'Örnek talebin destek ekibine görünümü'}>
            <div className="tk-stub" aria-hidden="true">
                <span className="tk-stub-text">
                    <span className="tk-stub-label">Talep</span>
                    <span className="tk-stub-no">#SL-2481</span>
                </span>
            </div>

            <div className="tk-body" key={audience}>
                <div className="tk-head">
                    <div>
                        <div className="tk-title">Siparişim hasarlı geldi</div>
                        <div className="tk-meta">
                            {audience === 'customer' ? 'Acme destek merkezi' : 'Ayşe K. açtı, bugün 09:12'}
                        </div>
                    </div>
                    <span className="badge priority-High">Yüksek</span>
                </div>

                {audience === 'customer' ? (
                    <>
                        <ol className="tk-stages" aria-label="Talebin aşaması: İşlemde">
                            <li className="done">Açık</li>
                            <li className="current">İşlemde</li>
                            <li>Çözüldü</li>
                        </ol>
                        <div className="tk-msg tk-msg-support">
                            <div className="tk-msg-author">Mert <span>destek ekibi</span><em className="tk-new">Yeni yanıt</em></div>
                            <p>Yeni ürününüz yarın kargoda. Hasarlı ürünü kurye kapınızdan alacak.</p>
                        </div>
                    </>
                ) : (
                    <>
                        <dl className="tk-facts">
                            <div><dt>Atanan</dt><dd>Mert</dd></div>
                            <div><dt>Durum</dt><dd>İşlemde</dd></div>
                        </dl>
                        <div className="tk-sla">
                            <div className="tk-sla-row"><span>Yanıt süresi</span><strong>18 sa 20 dk kaldı</strong></div>
                            <div className="tk-sla-bar"><span style={{ width: '24%' }} /></div>
                        </div>
                        <div className="tk-msg tk-msg-note">
                            <div className="tk-msg-author">Mert <span>iç not, müşteri görmez</span></div>
                            <p>Depodan yeni ürün ayrıldı, kargo yarın sabah çıkıyor.</p>
                        </div>
                    </>
                )}
            </div>
        </figure>
    );
}
