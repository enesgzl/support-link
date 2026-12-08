interface LogoProps {
    size?: number;
    primary?: string;
    secondary?: string;
}

export function Logo({ size = 24, primary = '#2563eb', secondary = '#3b82f6' }: LogoProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M13.939 10.939a2.828 2.828 0 1 0-4-4l-3 3a2.828 2.828 0 1 0 4 4" stroke={primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10.061 13.061a2.828 2.828 0 1 0 4 4l3-3a2.828 2.828 0 1 0-4-4" stroke={secondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}
