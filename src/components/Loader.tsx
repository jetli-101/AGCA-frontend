/* eslint-disable @next/next/no-img-element */

export default function Loader() {
    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--c-bg-ffffff)',
            }}
        >
            <img
                src="/assets/images/smoothsurf-logo.png"
                alt="SmoothSurf Technologies"
                style={{ height: '48px', width: 'auto', marginBottom: '16px' }}
            />
            <div
                style={{
                    height: '4px',
                    width: '192px',
                    overflow: 'hidden',
                    borderRadius: '9999px',
                    backgroundColor: 'var(--c-bg-e5e7eb)',
                }}
            >
                <div
                    style={{
                        height: '100%',
                        backgroundColor: '#f97316',
                        animation: 'progress 2s linear infinite',
                    }}
                />
            </div>
        </div>
    );
}
