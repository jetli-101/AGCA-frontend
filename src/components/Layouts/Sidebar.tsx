/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { useSelector, useDispatch } from 'react-redux';
import {
    IconHome, IconCaretDown, IconSearch, IconX,
    IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand,
    IconLayoutDashboard, IconBrain, IconWorld, IconTargetArrow, IconBuilding, IconAddressBook,
    IconDeviceDesktopAnalytics, IconAlertTriangle, IconSignal5g, IconRadar, IconSpy, IconChartBar,
    IconChartInfographic, IconSend, IconFileDescription, IconRepeat, IconUsers, IconRobot,
    IconAdjustments, IconGitBranch, IconListCheck, IconHistory, IconHeartRateMonitor, IconBellRinging,
    IconPhoneCall, IconPhoneIncoming, IconBell, IconChartPie, IconTrendingUp, IconChartDots3,
    IconCurrencyDollar, IconUsersGroup, IconShieldLock, IconAppWindow, IconAffiliate,
    IconPlugConnected, IconCpu, IconSettings, IconFileAnalytics, IconSearch as IconSearchModule,
} from '@tabler/icons-react';
import { RootState } from '@/redux/rootReducer';
import { AppDispatch } from '@/redux/store';
import { getUserAuthorizedModules } from '@/redux/slices/rbacSlice';
import { useSidebar } from '@/hooks/useSidebar';

const PerfectScrollbar = dynamic(() => import('react-perfect-scrollbar'), { ssr: false });
const AnimateHeight = dynamic(() => import('react-animate-height'), { ssr: false });

const ICON_MAP: Record<string, any> = {
    IconLayoutDashboard, IconBrain, IconWorld, IconSearch: IconSearchModule, IconTargetArrow,
    IconBuilding, IconAddressBook, IconDeviceDesktopAnalytics, IconAlertTriangle, IconSignal5g,
    IconRadar, IconSpy, IconChartBar, IconChartInfographic, IconSend, IconFileDescription,
    IconRepeat, IconUsers, IconRobot, IconAdjustments, IconGitBranch, IconListCheck, IconHistory,
    IconHeartRateMonitor, IconBellRinging, IconPhoneCall, IconPhoneIncoming, IconBell, IconChartPie,
    IconTrendingUp, IconChartDots3, IconCurrencyDollar, IconUsersGroup, IconShieldLock,
    IconAppWindow, IconAffiliate, IconPlugConnected, IconCpu, IconSettings, IconFileAnalytics,
};

function getIcon(iconName: string) {
    return ICON_MAP[iconName] || IconHome;
}

interface ApiModule {
    id: string;
    name: string;
    text_id: string;
    header: string;
    url_path: string | null;
    icon: string;
    order_no: number;
    is_active: boolean;
    is_non_module: boolean;
    children: ApiModule[];
}

interface SidebarItem {
    key: string;
    label: string;
    icon: any;
    href?: string;
    children?: { key: string; label: string; href: string }[];
}

interface SidebarSection {
    header: string;
    items: SidebarItem[];
}

function buildSections(modules: ApiModule[]): SidebarSection[] {
    const grouped: Record<string, ApiModule[]> = {};
    const headerOrder: string[] = [];

    for (const mod of modules) {
        const header = mod.header || '';
        if (!grouped[header]) {
            grouped[header] = [];
            headerOrder.push(header);
        }
        grouped[header].push(mod);
    }

    const sections: SidebarSection[] = [];

    for (const header of headerOrder) {
        const mods = grouped[header];
        const items: SidebarItem[] = [];

        for (const mod of mods) {
            if (mod.children && mod.children.length > 0) {
                items.push({
                    key: mod.text_id,
                    label: mod.name,
                    icon: getIcon(mod.icon),
                    href: mod.url_path || undefined,
                    children: mod.children.map((child) => ({
                        key: child.text_id,
                        label: child.name,
                        href: child.url_path || `/dashboard/${child.text_id}`,
                    })),
                });
            } else {
                items.push({
                    key: mod.text_id,
                    label: mod.name,
                    icon: getIcon(mod.icon),
                    href: mod.url_path || `/dashboard/${mod.text_id}`,
                });
            }
        }

        sections.push({ header, items });
    }

    return sections;
}

export default function Sidebar() {
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const [currentMenu, setCurrentMenu] = useState('');
    const [mounted, setMounted] = useState(false);
    const [search, setSearch] = useState('');
    const semidark = useSelector((state: RootState) => state.themeConfig.semidark);
    const { sidebarCollapsed, toggleSidebar } = useSidebar();
    const { authorizedModules, loading: modulesLoading } = useSelector((state: RootState) => state.rbac);
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);

    useEffect(() => { setMounted(true); }, []);

    useEffect(() => {
        if (isAuthenticated && authorizedModules.length === 0) {
            dispatch(getUserAuthorizedModules());
        }
    }, [isAuthenticated, dispatch]);

    const menuSections = useMemo(() => buildSections(authorizedModules as ApiModule[]), [authorizedModules]);

    const toggleMenu = (value: string) => {
        setCurrentMenu((old) => (old === value ? '' : value));
    };

    const isActive = (href: string) => router.pathname === href || router.pathname.startsWith(href + '/');

    if (!mounted) {
        return (
            <div className={semidark ? 'dark' : ''}>
                <nav
                    className={`sidebar fixed bottom-0 top-0 z-50 h-full min-h-screen ${sidebarCollapsed ? 'w-[80px]' : 'w-[260px]'}`}
                    style={{ backgroundColor: 'var(--c-bg-ffffff)', boxShadow: '5px 0 25px 0 rgba(94,92,154,0.1)' }}
                >
                    <div className="h-full" style={{ backgroundColor: 'var(--c-bg-ffffff)' }}></div>
                </nav>
            </div>
        );
    }

    const filteredSections = search.trim()
        ? menuSections
              .map((section) => ({
                  ...section,
                  items: section.items.filter(
                      (item) =>
                          item.label.toLowerCase().includes(search.toLowerCase()) ||
                          item.children?.some((c) => c.label.toLowerCase().includes(search.toLowerCase()))
                  ),
              }))
              .filter((s) => s.items.length > 0)
        : menuSections;

    return (
        <div className={semidark ? 'dark' : ''}>
            <nav
                className={`sidebar fixed bottom-0 top-0 z-50 h-full min-h-screen transition-all duration-300 ${
                    sidebarCollapsed ? 'w-[80px]' : 'w-[260px]'
                }`}
                style={{ backgroundColor: 'var(--c-bg-ffffff)', boxShadow: '5px 0 25px 0 rgba(94,92,154,0.1)' }}
            >
                <div className="flex h-full flex-col" style={{ backgroundColor: 'var(--c-bg-ffffff)' }}>
                    {/* Logo */}
                    <div
                        className="flex items-center justify-between px-4 py-4"
                        style={{ backgroundColor: 'var(--c-bg-ffffff)', borderBottom: '1px solid var(--c-border-e5e7eb)' }}
                    >
                        <div className="flex min-w-0 flex-1 items-center">
                            {!sidebarCollapsed ? (
                                <Link href="/dashboard" className="group flex min-w-0 flex-1 items-center transition-all duration-300 hover:opacity-90">
                                    <img
                                        src="/assets/images/smoothsurf-logo.png"
                                        alt="SmoothSurf Technologies"
                                        style={{ height: '40px', width: 'auto', objectFit: 'contain' }}
                                    />
                                </Link>
                            ) : (
                                <Link href="/dashboard" className="mx-auto flex items-center justify-center">
                                    <img
                                        src="/assets/images/smoothsurf-logo.png"
                                        alt="SmoothSurf"
                                        style={{ height: '32px', width: '32px', objectFit: 'contain' }}
                                    />
                                </Link>
                            )}
                        </div>

                        <button
                            type="button"
                            className="hidden lg:flex"
                            style={{
                                height: '32px', width: '32px', alignItems: 'center', justifyContent: 'center',
                                borderRadius: '8px', border: '1px solid transparent', transition: 'all 0.3s',
                                backgroundColor: 'transparent', cursor: 'pointer',
                            }}
                            onClick={toggleSidebar}
                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--c-bg-fff7ed)'; e.currentTarget.style.borderColor = 'rgba(249,115,22,0.2)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
                        >
                            {sidebarCollapsed ? (
                                <IconLayoutSidebarLeftExpand style={{ height: '16px', width: '16px', color: 'var(--c-text-6b7280)' }} />
                            ) : (
                                <IconLayoutSidebarLeftCollapse style={{ height: '16px', width: '16px', color: 'var(--c-text-6b7280)' }} />
                            )}
                        </button>
                    </div>

                    {/* Menu */}
                    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--c-bg-ffffff)' }}>
                        {PerfectScrollbar ? (
                            <PerfectScrollbar className="relative h-full" style={{ backgroundColor: 'var(--c-bg-ffffff)' }}>
                                <ul className="relative mt-4 space-y-0.5 p-4 py-0 font-semibold">
                                    {modulesLoading && authorizedModules.length === 0 ? (
                                        <li className="px-4 py-8 text-center text-sm text-gray-400">Loading modules...</li>
                                    ) : filteredSections.length === 0 && !modulesLoading ? (
                                        <li className="px-4 py-8 text-center text-sm text-gray-400">No modules available</li>
                                    ) : (
                                        filteredSections.map((section) => (
                                            <div key={section.header || 'top'}>
                                                {section.header && !sidebarCollapsed && (
                                                    <h2
                                                        className="-mx-4 mb-1 flex items-center px-7 py-3 font-extrabold uppercase"
                                                        style={{ backgroundColor: 'var(--c-sidebar-heading)', fontSize: '0.75rem', letterSpacing: '0.05em', color: 'var(--c-text-6b7280)' }}
                                                    >
                                                        <span>{section.header}</span>
                                                    </h2>
                                                )}
                                                {section.items.map((item) => {
                                                    const Icon = item.icon;
                                                    const hasChildren = !!item.children && item.children.length > 0;
                                                    const isMenuActive = currentMenu === item.key;

                                                    if (!hasChildren) {
                                                        return (
                                                            <li key={item.key} className="menu nav-item">
                                                                <Link
                                                                    href={item.href!}
                                                                    className={`nav-link group relative ${isActive(item.href!) ? 'active' : ''}`}
                                                                >
                                                                    <div className="flex items-center">
                                                                        <Icon className="shrink-0 group-hover:!text-primary" />
                                                                        {!sidebarCollapsed && (
                                                                            <span style={{ color: 'var(--c-text-0e1726)', paddingLeft: '12px' }}>
                                                                                {item.label}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    {sidebarCollapsed && (
                                                                        <div className="pointer-events-none absolute -right-2 top-1/2 z-50 -translate-y-1/2 translate-x-full whitespace-nowrap rounded-lg px-2 py-1 text-xs text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100" style={{ backgroundColor: '#111827' }}>
                                                                            {item.label}
                                                                            <div className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45" style={{ backgroundColor: '#111827' }}></div>
                                                                        </div>
                                                                    )}
                                                                </Link>
                                                            </li>
                                                        );
                                                    }

                                                    return (
                                                        <li key={item.key} className="menu nav-item">
                                                            <button
                                                                type="button"
                                                                className={`${isMenuActive ? 'active' : ''} nav-link group relative w-full`}
                                                                onClick={() => {
                                                                    if (sidebarCollapsed) toggleSidebar();
                                                                    else toggleMenu(item.key);
                                                                }}
                                                            >
                                                                <div className="flex items-center">
                                                                    <Icon className="shrink-0 group-hover:!text-primary" />
                                                                    {!sidebarCollapsed && (
                                                                        <span style={{ color: 'var(--c-text-0e1726)', paddingLeft: '12px' }}>
                                                                            {item.label}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                {!sidebarCollapsed && (
                                                                    <div className={isMenuActive ? '' : '-rotate-90 rtl:rotate-90'}>
                                                                        <IconCaretDown style={{ height: '16px', width: '16px' }} />
                                                                    </div>
                                                                )}
                                                            </button>
                                                            {!sidebarCollapsed && AnimateHeight && (
                                                                <AnimateHeight duration={300} height={isMenuActive ? 'auto' : 0}>
                                                                    <ul className="sub-menu" style={{ color: 'var(--c-text-6b7280)' }}>
                                                                        {item.children!.map((child) => (
                                                                            <li key={child.key}>
                                                                                <Link
                                                                                    href={child.href}
                                                                                    className={isActive(child.href) ? 'active' : ''}
                                                                                >
                                                                                    {child.label}
                                                                                </Link>
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                </AnimateHeight>
                                                            )}
                                                        </li>
                                                    );
                                                })}
                                            </div>
                                        ))
                                    )}
                                </ul>
                            </PerfectScrollbar>
                        ) : null}
                    </div>

                    {/* Search at bottom */}
                    <div
                        className="sticky bottom-0 left-0 right-0 z-20 flex items-center gap-2 px-4 py-3"
                        style={{ backgroundColor: 'var(--c-bg-ffffff)', borderTop: '1px solid var(--c-border-e5e7eb)' }}
                    >
                        {sidebarCollapsed ? (
                            <span className="mx-auto" style={{ color: 'var(--c-text-9ca3af)' }}>
                                <IconSearch style={{ height: '20px', width: '20px' }} />
                            </span>
                        ) : (
                            <>
                                <IconSearch style={{ height: '20px', width: '20px', color: 'var(--c-text-9ca3af)' }} />
                                <div className="relative w-full">
                                    <input
                                        type="text"
                                        className="w-full rounded py-2 pl-3 pr-8 text-sm focus:outline-none"
                                        style={{ border: '1px solid var(--c-border-d1d5db)', backgroundColor: 'var(--c-bg-f9fafb)', color: 'var(--c-text-0e1726)' }}
                                        placeholder="Search menu..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                    {search && (
                                        <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2" style={{ color: 'var(--c-text-9ca3af)' }} onClick={() => setSearch('')}>
                                            <IconX size={16} />
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </nav>
        </div>
    );
}
