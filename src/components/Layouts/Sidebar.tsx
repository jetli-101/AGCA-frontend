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

