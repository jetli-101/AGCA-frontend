import { useEffect, useState } from 'react';

const SIDEBAR_COLLAPSED_KEY = 'sidebarCollapsed';

export const useSidebar = () => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
        if (typeof window !== 'undefined') {
            const storedValue = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
            return storedValue ? JSON.parse(storedValue) : window.innerWidth < 1024;
        }
        return false;
    });

    const toggleSidebar = () => {
        const newValue = !sidebarCollapsed;
        setSidebarCollapsed(newValue);
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, JSON.stringify(newValue));
        window.dispatchEvent(
            new StorageEvent('storage', {
                key: SIDEBAR_COLLAPSED_KEY,
                newValue: String(newValue),
            })
        );
    };

    useEffect(() => {
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === SIDEBAR_COLLAPSED_KEY) {
                setSidebarCollapsed(e.newValue === 'true');
            }
        };

        const handleResize = () => {
            if (window.innerWidth < 1024 && !sidebarCollapsed) {
                toggleSidebar();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('resize', handleResize);
        };
    }, [sidebarCollapsed]);

    return { sidebarCollapsed, toggleSidebar };
};
