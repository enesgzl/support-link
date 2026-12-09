import { useEffect, useState } from 'react';
import { useInView } from '../../hooks/useInView';

// Senaryonun adımları ve başlama anları (ms). Her adım iki ekranda da bir şeyi değiştirir.
const beats = [
    { at: 500, caption: 'Müşteri talebini yazar; talep anında destek paneline düşer.' },
    { at: 2100, caption: 'Destek uzmanı talebi üstlenir; müşteri talebin işlemde olduğunu görür.' },
    { at: 3700, caption: 'Ekip içi bir not bırakılır. Bu not müşteriye hiçbir zaman gösterilmez.' },
    { at: 5300, caption: 'Yanıt yazılır ve müşterinin ekranına geçer.' },
    { at: 6900, caption: 'Talep çözüldü olarak işaretlenir; iki taraf da aynı durumu görür.' },
];

function prefersReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function statusFor(step: number) {
    if (step >= 5) return { label: 'Çözüldü', cls: 'status-Resolved' };
    if (step >= 2) return { label: 'İşlemde', cls: 'status-InProgress' };
    return { label: 'Açık', cls: 'status-Open' };
}

// "Aynı talep, iki ekran": solda müşteri portalı, sağda destek paneli. Bölüm ekrana girince
// senaryo bir kez oynar; "Tekrar oynat" ile baştan izlenir. Hareket azaltma tercihinde son hâl gösterilir.
export function TwoScreensDemo() {
    const { ref, inView } = useInView<HTMLDivElement>(0.35);
    const [reduced] = useState(prefersReducedMotion);
    const [run, setRun] = useState(0);
    const [step, setStep] = useState(() => (prefersReducedMotion() ? beats.length : 0));

    useEffect(() => {
        if (!inView || (reduced && run === 0)) return;
        const timers = beats.map((beat, i) => window.setTimeout(() => setStep(i + 1), reduced ? i * 10 : beat.at));
        return () => timers.forEach((t) => window.clearTimeout(t));
    }, [inView, run, reduced]);

    const replay = () => {
        setStep(0);
        setRun((r) => r + 1);
    };

    const status = statusFor(step);
    const finished = step >= beats.length;

    return (
        <div ref={ref} className="duo">
            <div className="duo-screens" aria-hidden="true">
                <div className="duo-frame">
                    <div className="duo-bar">
                        <span className="duo-dots"><i /><i /><i /></span>
                        <span className="duo-bar-title">Müşteri portalı</span>
                    </div>
                    <div className="duo-content">
                        <div className="duo-portal-head">Acme destek merkezi</div>
                        <div className="duo-ticket-head">
                            <span className="duo-ticket-title">Faturamda eski adresim yazıyor</span>
                            {step >= 1 && <span key={status.label} className={`badge ${status.cls} duo-pop`}>{status.label}</span>}
                        </div>
                        <div className="duo-thread">
                            {step === 0 && <div className="duo-composer"><span className="duo-caret" />Mesajınızı yazın…</div>}
                            {step >= 1 && (
                                <div className="duo-msg duo-msg-right duo-enter">
                                    <b>Siz</b>
                                    <p>Aralık faturamda eski adresim yazıyor. Yeni adresim Kadıköy, İstanbul.</p>
                                </div>
                            )}
                            {step >= 2 && <div className="duo-event duo-enter">İlgilenen: Mert</div>}
                            {step >= 4 && (
                                <div className="duo-msg duo-msg-left duo-enter">
                                    <b>Mert <span>destek ekibi</span></b>
                                    <p>Adresinizi güncelledik, yeni faturanız e-postanıza gönderildi.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="duo-frame duo-frame-panel">
                    <div className="duo-bar">
                        <span className="duo-dots"><i /><i /><i /></span>
                        <span className="duo-bar-title">Destek paneli</span>
                    </div>
                    <div className="duo-content">
                        {step === 1 && <div className="duo-toast duo-enter">Yeni talep: ayse</div>}
                        <div className="duo-ticket-head">
                            <span className="duo-ticket-title">{step >= 1 ? 'Faturamda eski adresim yazıyor' : 'Henüz talep yok'}</span>
                            {step >= 1 && <span key={status.label} className={`badge ${status.cls} duo-pop`}>{status.label}</span>}
                        </div>
                        {step >= 1 && (
                            <div className="duo-facts duo-enter">
                                <span>ayse açtı</span>
                                <span className="badge priority-Normal">Normal</span>
                                {step >= 2 ? <span className="duo-assignee duo-pop">Atanan: Mert</span> : <span className="duo-unassigned">Atanmamış</span>}
                            </div>
                        )}
                        <div className="duo-thread">
                            {step >= 1 && (
                                <div className="duo-msg duo-msg-left duo-enter">
                                    <b>ayse <span>müşteri</span></b>
                                    <p>Aralık faturamda eski adresim yazıyor. Yeni adresim Kadıköy, İstanbul.</p>
                                </div>
                            )}
                            {step >= 3 && (
                                <div className="duo-msg duo-msg-note duo-enter">
                                    <b>Mert <span>iç not</span></b>
                                    <p>Muhasebeye ilettim, fatura yeniden kesildi.</p>
                                </div>
                            )}
                            {step >= 4 && (
                                <div className="duo-msg duo-msg-right duo-enter">
                                    <b>Mert</b>
                                    <p>Adresinizi güncelledik, yeni faturanız e-postanıza gönderildi.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="duo-captions">
                <ol>
                    {beats.map((beat, i) => (
                        <li key={beat.caption} className={i + 1 === step ? 'current' : i + 1 < step ? 'done' : undefined}
                            aria-current={i + 1 === step ? 'step' : undefined}>
                            {beat.caption}
                        </li>
                    ))}
                </ol>
                <button type="button" className="duo-replay" onClick={replay} disabled={!finished && step > 0}>
                    Tekrar oynat
                </button>
            </div>
        </div>
    );
}
