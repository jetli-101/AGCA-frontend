'use client';

import { PropsWithChildren, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/rootReducer';
import { toggleSidebar } from '@/redux/slices/themeConfigSlice';
import { useSidebar } from '@/hooks/useSidebar';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';
import Loader from '../Loader';

export default function DefaultLayout({ children }: PropsWithChildren) {
    const [mounted, setMounted] = useState(false);
    const [showLoader, setShowLoader] = useState(true);
    const [isMobile, setIsMobile] = useState(false);
    const themeConfig = useSelector((state: RootState) => state.themeConfig);
    const { sidebarCollapsed } = useSidebar();
    const dispatch = useDispatch();

    useEffect(() => {
        setMounted(true);

        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };
        handleResize();
        window.addEventListener('resize', handleResize);

        const loaderTimeout = setTimeout(() => setShowLoader(false), 300);

        return () => {
            window.removeEventListener('resize', handleResize);
            clearTimeout(loaderTimeout);
        };
    }, []);

    if (!mounted) return null;

    return (
        <div
            className={`${themeConfig.menu} ${themeConfig.layout} main-section relative w-full font-[Nunito] text-sm font-normal antialiased`}
            style={{ height: '100vh', overflow: 'hidden' }}
        >
            {showLoader && <Loader />}

            {themeConfig.sidebar && isMobile && (
                <div className="fixed inset-0 z-50 bg-black/60 lg:hidden" onClick={() => dispatch(toggleSidebar())} />
            )}

            {/* Sidebar — fixed, scrolls independently */}
            <Sidebar />

            {/* Main content area — scrolls independently */}
            <div
                className={`${themeConfig.navbar} transition-all duration-300`}
                style={{
                    marginLeft: isMobile ? 0 : sidebarCollapsed ? '80px' : '260px',
                    height: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <Header isMobile={isMobile} />
                <div
                    className="animate-fadeIn p-4 sm:p-6"
                    style={{ flex: 1, overflowY: 'auto' }}
                >
                    {children}
                </div>
                <Footer />
            </div>
        </div>
    );
}
