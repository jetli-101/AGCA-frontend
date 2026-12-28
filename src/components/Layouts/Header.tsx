'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { IconBell, IconMenu2, IconUser, IconLogout, IconSettings, IconMoon, IconSun, IconSearch } from '@tabler/icons-react';
import type { RootState } from '@/redux/rootReducer';
import { toggleSidebar, toggleTheme } from '@/redux/slices/themeConfigSlice';
import { logout } from '@/redux/slices/authSlice';
import Dropdown from '../Dropdown';

interface HeaderProps {
    isMobile?: boolean;
}

const Header = ({ isMobile }: HeaderProps) => {
    const router = useRouter();
    const dispatch = useDispatch();
    const themeConfig = useSelector((state: RootState) => state.themeConfig);
    const { user } = useSelector((state: RootState) => state.auth);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleLogout = () => {
        dispatch(logout());
        router.push('/auth/login');
    };

    const getUserDisplayName = () => {
        if (user?.first_name && user?.last_name) return `${user.first_name} ${user.last_name}`;
        return user?.email || 'Admin';
    };

    const getUserInitials = () => {
        if (user?.first_name && user?.last_name) return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
        return 'AD';
    };

    if (!mounted) return null;

    return (
        <header
            className="sticky top-0 z-[999]"
            style={{
                backgroundColor: '#ffffff',
                borderBottom: '1px solid #e5e7eb',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    height: '60px',
                    padding: '0 1.5rem',
                }}
            >
                {/* Left side */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {isMobile && (
                        <button
                            type="button"
                            onClick={() => dispatch(toggleSidebar())}
                            aria-label={themeConfig.sidebar ? 'Close menu' : 'Open menu'}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: 'transparent',
                                color: '#374151',
                                cursor: 'pointer',
                            }}
                        >
                            <IconMenu2 size={20} />
                        </button>
                    )}

                    {/* Search bar */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            backgroundColor: '#f9fafb',
                            border: '1px solid #e5e7eb',
                            borderRadius: '9999px',
                            padding: '0.5rem 1rem',
                            minWidth: isMobile ? '160px' : '320px',
                        }}
                    >
                        <IconSearch size={16} style={{ color: '#9ca3af' }} />
                        <input
                            type="text"
                            placeholder="Search leads, agents, campaigns..."
                            style={{
                                border: 'none',
                                outline: 'none',
                                backgroundColor: 'transparent',
                                fontSize: '0.8125rem',
                                color: '#374151',
                                width: '100%',
                            }}
                        />
                    </div>
                </div>

                {/* Right side */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {/* Theme toggle */}
                    <button
                        type="button"
                        onClick={() => dispatch(toggleTheme(themeConfig.isDarkMode ? 'light' : 'dark'))}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '36px',
                            height: '36px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: 'transparent',
                            color: '#6b7280',
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#f3f4f6'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                    >
                        {themeConfig.isDarkMode ? <IconSun size={18} /> : <IconMoon size={18} />}
                    </button>

