import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchUserStats } from '@/redux/slices/userSlice';
import BreadCrumb from '@/components/BreadCrumb';
import { DefaultButton } from '@/components/Buttons';
import DataGrid, { Column } from '@/components/DataGrid';
import Tab from '@/components/Tab';
import {
    IconUsers, IconUserCheck, IconUserOff, IconShield,
    IconShieldOff, IconUserPlus, IconLogin, IconLoader2,
    IconRefresh, IconAlertTriangle, IconClock, IconActivity,
    IconChartBar, IconLock,
} from '@tabler/icons-react';
import {
    BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const SERIES_BLUE = '#257de0';
const SERIES_ORANGE = '#f47230';
const SERIES_AQUA = '#00b894';

function formatTimeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

function parseBrowser(ua: string) {
    if (!ua) return 'Unknown';
    if (ua.includes('curl')) return 'curl (API)';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Edg')) return 'Edge';
    if (ua.includes('Chrome')) return 'Chrome';
    if (ua.includes('Safari')) return 'Safari';
    return 'Other';
}

export default function UserTracker() {
    const dispatch = useDispatch<AppDispatch>();
    const { stats, statsLoading } = useSelector((state: RootState) => state.users);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => { dispatch(fetchUserStats()); }, [dispatch]);

    if (statsLoading && !stats) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <IconLoader2 className="h-10 w-10 animate-spin text-orange-500" />
                    <p className="text-sm text-gray-500">Loading user analytics...</p>
                </div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <p className="text-sm text-gray-500">No data available.</p>
            </div>
        );
    }

    const activePercent = stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0;

    const statCards = [
        { label: 'Total Users', value: stats.total, icon: IconUsers, color: 'text-gray-600' },
        { label: 'Active', value: stats.active, icon: IconUserCheck, color: 'text-green-600', sub: `${activePercent}% of total` },
        { label: 'Inactive', value: stats.inactive, icon: IconUserOff, color: 'text-yellow-600' },
        { label: 'Never Logged In', value: stats.never_logged_in, icon: IconClock, color: 'text-red-600' },
        { label: 'With Roles', value: stats.users_with_roles, icon: IconShield, color: 'text-blue-600' },
        { label: 'Without Roles', value: stats.users_without_roles, icon: IconShieldOff, color: 'text-orange-600' },
        { label: 'Multi-Role', value: stats.multi_role_users, icon: IconUserPlus, color: 'text-purple-600' },
        { label: 'Logins Today', value: stats.logins_today, icon: IconLogin, color: 'text-emerald-600' },
    ];

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'activity', label: 'Activity' },
        { id: 'security', label: 'Security' },
    ];

    const roleChartData = stats.role_distribution.map((r) => ({
        name: r.name,
        members: r.member_count,
    }));

    const loginColumns: Column[] = [
        { accessor: 'user_name', title: 'User', render: (row: any) => (
            <div>
                <p className="text-sm font-medium text-gray-900">{row.user_name}</p>
                <p className="text-xs text-gray-500">{row.user_email}</p>
            </div>
        )},
        { accessor: 'ip_address', title: 'IP Address', render: (row: any) => (
            <span className="text-sm text-gray-600">{row.ip_address || '—'}</span>
        )},
        { accessor: 'user_agent', title: 'Browser', render: (row: any) => (
            <span className="text-xs font-medium text-gray-600">{parseBrowser(row.user_agent)}</span>
        )},
        { accessor: 'created_at', title: 'Time', render: (row: any) => (
            <span className="text-sm text-gray-500">{formatTimeAgo(row.created_at)}</span>
        )},
    ];

    const securityUserColumns: Column[] = [
        { accessor: 'email', title: 'Email', render: (row: any) => (
            <span className="text-sm font-medium text-gray-900">{row.email}</span>
        )},
        { accessor: 'name', title: 'Name', render: (row: any) => (
            <span className="text-sm text-gray-600">
                {`${row.first_name || ''} ${row.last_name || ''}`.trim() || '—'}
            </span>
        )},
        { accessor: 'is_active', title: 'Status', render: (row: any) => (
            <span className={`text-xs font-semibold ${row.is_active ? 'text-green-600' : 'text-yellow-600'}`}>
                {row.is_active ? 'Active' : 'Inactive'}
            </span>
        )},
        { accessor: 'date_joined', title: 'Joined', render: (row: any) => (
            <span className="text-sm text-gray-500">{new Date(row.date_joined).toLocaleDateString()}</span>
        )},
    ];

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

