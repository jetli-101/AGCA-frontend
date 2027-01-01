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
                backgroundColor: 'var(--c-bg-ffffff)',
                borderBottom: '1px solid var(--c-border-e5e7eb)',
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
                                color: 'var(--c-text-374151)',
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
                            backgroundColor: 'var(--c-bg-f9fafb)',
                            border: '1px solid var(--c-border-e5e7eb)',
                            borderRadius: '9999px',
                            padding: '0.5rem 1rem',
                            minWidth: isMobile ? '160px' : '320px',
                        }}
                    >
                        <IconSearch size={16} style={{ color: 'var(--c-text-9ca3af)' }} />
                        <input
                            type="text"
                            placeholder="Search leads, agents, campaigns..."
                            style={{
                                border: 'none',
                                outline: 'none',
                                backgroundColor: 'transparent',
                                fontSize: '0.8125rem',
                                color: 'var(--c-text-374151)',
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
                            color: 'var(--c-text-6b7280)',
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--c-bg-f3f4f6)'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                    >
                        {themeConfig.isDarkMode ? <IconSun size={18} /> : <IconMoon size={18} />}
                    </button>

                    {/* Notifications */}
                    <Dropdown
                        offset={[0, 8]}
                        placement="bottom-end"
                        btnClassName="relative flex items-center justify-center"
                        button={
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '8px',
                                    color: 'var(--c-text-6b7280)',
                                    cursor: 'pointer',
                                    position: 'relative',
                                    transition: 'all 0.15s',
                                }}
                                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--c-bg-f3f4f6)'; }}
                                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                            >
                                <IconBell size={18} />
                                <span
                                    style={{
                                        position: 'absolute',
                                        top: '4px',
                                        right: '4px',
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        backgroundColor: '#ea580c',
                                        border: '2px solid var(--c-border-ffffff)',
                                    }}
                                />
                            </span>
                        }
                    >
                        <div style={{ width: '360px', borderRadius: '12px', backgroundColor: 'var(--c-bg-ffffff)', border: '1px solid var(--c-border-e5e7eb)', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1rem', borderBottom: '1px solid var(--c-border-f3f4f6)' }}>
                                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--c-text-1f2937)' }}>Notifications</span>
                                <span style={{ fontSize: '0.6875rem', color: '#ea580c', fontWeight: 500, cursor: 'pointer' }}>Mark all read</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem', color: 'var(--c-text-9ca3af)' }}>
                                <IconBell size={28} style={{ marginBottom: '0.5rem' }} />
                                <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--c-text-6b7280)' }}>No notifications yet</span>
                                <span style={{ fontSize: '0.6875rem', color: 'var(--c-text-9ca3af)' }}>You&apos;re all caught up</span>
                            </div>
                        </div>
                    </Dropdown>

                    {/* Divider */}
                    <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--c-bg-e5e7eb)', margin: '0 0.25rem' }} />

                    {/* User profile */}
                    <Dropdown
                        offset={[0, 8]}
                        placement="bottom-end"
                        btnClassName="relative flex items-center gap-2"
                        button={
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.625rem',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s',
                                }}
                                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--c-bg-f3f4f6)'; }}
                                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                            >
                                <div
                                    style={{
                                        width: '34px',
                                        height: '34px',
                                        borderRadius: '8px',
                                        backgroundColor: 'var(--c-bg-fff7ed)',
                                        color: '#ea580c',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                    }}
                                >
                                    {getUserInitials()}
                                </div>
                                <div className="hidden sm:block" style={{ textAlign: 'left' as const }}>
                                    <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--c-text-1f2937)', lineHeight: 1.2 }}>{getUserDisplayName()}</div>
                                    <div style={{ fontSize: '0.6875rem', color: 'var(--c-text-9ca3af)', lineHeight: 1.2 }}>Administrator</div>
                                </div>
                            </div>
                        }
                    >
                        <div style={{ width: '220px', borderRadius: '12px', backgroundColor: 'var(--c-bg-ffffff)', border: '1px solid var(--c-border-e5e7eb)', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                            <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--c-border-f3f4f6)' }}>
                                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--c-text-1f2937)' }}>{getUserDisplayName()}</div>
                                <div style={{ fontSize: '0.6875rem', color: 'var(--c-text-9ca3af)' }}>{user?.email}</div>
                            </div>
                            <div style={{ padding: '0.375rem' }}>
                                <Link
                                    href="/dashboard/profile"
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.8125rem', color: 'var(--c-text-374151)', textDecoration: 'none', transition: 'all 0.15s' }}
                                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--c-bg-f9fafb)'; }}
                                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                                >
                                    <IconUser size={15} style={{ color: 'var(--c-text-6b7280)' }} /> Profile
                                </Link>
                                <Link
                                    href="/dashboard/settings"
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.8125rem', color: 'var(--c-text-374151)', textDecoration: 'none', transition: 'all 0.15s' }}
                                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--c-bg-f9fafb)'; }}
                                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                                >
                                    <IconSettings size={15} style={{ color: 'var(--c-text-6b7280)' }} /> Settings
                                </Link>
                                <div style={{ height: '1px', backgroundColor: 'var(--c-bg-f3f4f6)', margin: '0.25rem 0' }} />
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.8125rem', color: '#dc2626', width: '100%', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', textAlign: 'left' as const, transition: 'all 0.15s' }}
                                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--c-bg-fef2f2)'; }}
                                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                                >
                                    <IconLogout size={15} /> Sign Out
                                </button>
                            </div>
                        </div>
                    </Dropdown>
                </div>
            </div>
        </header>
    );
};

export default Header;
