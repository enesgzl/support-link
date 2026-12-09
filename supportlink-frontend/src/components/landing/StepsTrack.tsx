import { useInView } from '../../hooks/useInView';

// Numaralı adımlar; ekrana girince adımları birleştiren çizgi bir kez çizilir
export function StepsTrack({ steps }: { steps: { title: string; text: string }[] }) {
    const { ref, inView } = useInView<HTMLOListElement>();

    return (
        <ol ref={ref} className={`lp-steps lp-steps-track${inView ? ' is-visible' : ''}`}>
            {steps.map((step) => (
                <li key={step.title} className="lp-step">
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                </li>
            ))}
        </ol>
    );
}
