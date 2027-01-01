import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const Breadcrumb: React.FC = () => {
    const router = useRouter();
    const [breadcrumbs, setBreadcrumbs] = useState<{ href: string; label: string }[]>([]);

    useEffect(() => {
        if (!router.pathname) return;

        const pathParts = router.pathname.split('/').filter(Boolean);

        const crumbs = pathParts.map((part, index) => {
            const href = '/' + pathParts.slice(0, index + 1).join('/');
            const label = part
                .split(/[-_]/)
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ')
                .replace(/\[|\]/g, '');
            return { href, label };
        });

        setBreadcrumbs(crumbs);
    }, [router.pathname]);

    if (!breadcrumbs.length) return null;

    return (
        <nav aria-label="Breadcrumb">
            <ol className="my-2 flex text-sm font-medium" style={{ color: 'var(--c-text-6b7280)' }}>
                <li className="flex items-center">
                    <a
                        onClick={() => router.push('/dashboard')}
                        className="cursor-pointer transition-colors hover:opacity-70"
                        style={{ color: 'var(--c-text-6b7280)' }}
                    >
                        Home
                    </a>
                </li>
                {breadcrumbs.map((crumb, index) => (
                    <li key={crumb.href} className="flex items-center">
                        <span className="mx-2" style={{ color: '#d1d5db' }}>/</span>
                        {index === breadcrumbs.length - 1 ? (
                            <span style={{ color: 'var(--c-text-1f2937)' }}>{crumb.label}</span>
                        ) : (
                            <a
                                onClick={() => router.push(crumb.href)}
                                className="cursor-pointer transition-colors hover:opacity-70"
                                style={{ color: 'var(--c-text-6b7280)' }}
                            >
                                {crumb.label}
                            </a>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
};

export default Breadcrumb;
