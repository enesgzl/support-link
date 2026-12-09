import { useEffect, useRef, useState } from 'react';

// Eleman ekrana ilk girdiğinde true olur ve öyle kalır (tek seferlik giriş animasyonları için)
export function useInView<T extends Element>(threshold = 0.35) {
    const ref = useRef<T | null>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element || inView) return;
        if (typeof IntersectionObserver === 'undefined') {
            const id = window.setTimeout(() => setInView(true), 0);
            return () => window.clearTimeout(id);
        }
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setInView(true);
                observer.disconnect();
            }
        }, { threshold });
        observer.observe(element);
        return () => observer.disconnect();
    }, [inView, threshold]);

    return { ref, inView };
}
