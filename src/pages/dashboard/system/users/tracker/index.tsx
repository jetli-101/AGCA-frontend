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

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">User Analytics</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Comprehensive overview of users, roles, activity, and security.
                    </p>
                </div>
                <DefaultButton variant="outline" size="sm" icon={<IconRefresh size={16} />} onClick={() => dispatch(fetchUserStats())}>
                    Refresh
                </DefaultButton>
            </div>

            {/* Stat tiles */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.label} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                            <div className="mb-2 flex items-center justify-between">
                                <Icon size={18} className="text-gray-400" />
                            </div>
                            <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
                            <p className="mt-0.5 text-xs text-gray-500">{card.label}</p>
                            {card.sub && <p className="mt-1 text-[10px] text-gray-400">{card.sub}</p>}
                        </div>
                    );
                })}
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <div className="flex gap-0">
                    {tabs.map((tab) => (
                        <Tab key={tab.id} label={tab.label} isActive={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} />
                    ))}
                </div>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {/* Role Distribution - horizontal bar */}
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div className="mb-1 flex items-center gap-2">
                                <IconChartBar size={18} className="text-gray-400" />
                                <h3 className="text-sm font-semibold text-gray-800">Role Distribution</h3>
                            </div>
                            <p className="mb-4 text-xs text-gray-400">{stats.role_distribution.length} roles configured</p>
                            {roleChartData.length > 0 ? (
                                <div className="h-[260px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={roleChartData} layout="vertical" margin={{ left: 10, right: 30 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                            <XAxis type="number" allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                            <YAxis type="category" dataKey="name" width={120} tick={{ fill: '#191919', fontSize: 12 }} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }}
                                                formatter={(value: any) => [value, 'Members']}
                                            />
                                            <Bar dataKey="members" fill={SERIES_BLUE} radius={[0, 4, 4, 0]} maxBarSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-[260px] items-center justify-center text-sm text-gray-400">No roles configured</div>
                            )}
                        </div>

                        {/* Registration Timeline - area */}
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div className="mb-1 flex items-center gap-2">
                                <IconActivity size={18} className="text-gray-400" />
                                <h3 className="text-sm font-semibold text-gray-800">Registration Timeline</h3>
                            </div>
                            <p className="mb-4 text-xs text-gray-400">Monthly user sign-ups</p>
                            {stats.registration_by_month.length > 0 ? (
                                <div className="h-[260px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={stats.registration_by_month} margin={{ left: 0, right: 10 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                            <XAxis dataKey="month" tick={{ fill: '#666', fontSize: 12 }} />
                                            <YAxis allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }}
                                                formatter={(value: any) => [value, 'Users']}
                                            />
                                            <Area type="monotone" dataKey="count" stroke={SERIES_AQUA} fill={SERIES_AQUA} fillOpacity={0.1} strokeWidth={2} name="Registrations" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-[260px] items-center justify-center text-sm text-gray-400">No registration data</div>
                            )}
                        </div>
                    </div>

                    {/* Quick Health Summary */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-4 text-sm font-semibold text-gray-800">System Health</h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <HealthItem
                                label="Role Coverage"
                                value={stats.total > 0 ? Math.round((stats.users_with_roles / stats.total) * 100) : 0}
                                detail={`${stats.users_with_roles} of ${stats.total} users have roles`}
                                status={stats.users_without_roles === 0 ? 'good' : stats.users_without_roles <= 2 ? 'warning' : 'critical'}
                            />
                            <HealthItem
                                label="Activity Rate"
                                value={activePercent}
                                detail={`${stats.active} active, ${stats.inactive} inactive`}
                                status={activePercent >= 90 ? 'good' : activePercent >= 70 ? 'warning' : 'critical'}
                            />
                            <HealthItem
                                label="Login Adoption"
                                value={stats.total > 0 ? Math.round(((stats.total - stats.never_logged_in) / stats.total) * 100) : 0}
                                detail={`${stats.never_logged_in} users never logged in`}
                                status={stats.never_logged_in === 0 ? 'good' : stats.never_logged_in <= 2 ? 'warning' : 'critical'}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Activity Tab */}
            {activeTab === 'activity' && (
                <div className="space-y-5">
                    {/* Login Trend Chart */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="mb-1 flex items-center gap-2">
                            <IconLogin size={18} className="text-gray-400" />
                            <h3 className="text-sm font-semibold text-gray-800">Login Activity (Last 30 Days)</h3>
                        </div>
                        <p className="mb-4 text-xs text-gray-400">{stats.logins_this_week} logins this week</p>
                        {stats.login_by_day.length > 0 ? (
                            <div className="h-[260px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={stats.login_by_day} margin={{ left: 0, right: 10 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis
                                            dataKey="day"
                                            tick={{ fill: '#666', fontSize: 12 }}
                                            tickFormatter={(v: any) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        />
                                        <YAxis allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }}
                                            labelFormatter={(v: any) => new Date(v).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                            formatter={(value: any) => [value, 'Logins']}
                                        />
                                        <Area type="monotone" dataKey="count" stroke={SERIES_ORANGE} fill={SERIES_ORANGE} fillOpacity={0.1} strokeWidth={2} name="Logins" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex h-[260px] items-center justify-center text-sm text-gray-400">No login data yet</div>
                        )}
                    </div>

                    {/* Recent Logins Table */}
                    <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
                        <DataGrid
                            columns={loginColumns}
                            data={stats.recent_logins}
                            title="Recent Login Activity"
                            searchable={false}
                            rowsPerPage={10}
                        />
                    </div>
                </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
                <div className="space-y-5">
                    {/* Security Summary Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <SecurityCard
                            icon={IconShieldOff}
                            title="Users Without Roles"
                            count={stats.users_without_roles}
                            status={stats.users_without_roles === 0 ? 'good' : 'warning'}
                            description="Users with no assigned role cannot access restricted modules."
                        />
                        <SecurityCard
                            icon={IconUserOff}
                            title="Inactive Accounts"
                            count={stats.inactive}
                            status={stats.inactive === 0 ? 'good' : 'warning'}
                            description="Deactivated user accounts in the system."
                        />
                        <SecurityCard
                            icon={IconAlertTriangle}
                            title="Never Logged In"
                            count={stats.never_logged_in}
                            status={stats.never_logged_in === 0 ? 'good' : 'critical'}
                            description="Created accounts that have never been used."
                        />
                    </div>

                    {/* Users Without Roles */}
                    {stats.no_role_users.length > 0 && (
                        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
                            <DataGrid
                                columns={securityUserColumns}
                                data={stats.no_role_users}
                                title="Users Without Roles"
                                searchable={false}
                                rowsPerPage={10}
                            />
                        </div>
                    )}

                    {/* Never Logged In Users */}
                    {stats.never_logged_users.length > 0 && (
                        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
                            <DataGrid
                                columns={securityUserColumns}
                                data={stats.never_logged_users}
                                title="Users Who Never Logged In"
                                searchable={false}
                                rowsPerPage={10}
                            />
                        </div>
                    )}

                    {/* Inactive Users */}
                    {stats.inactive_users.length > 0 && (
                        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
                            <DataGrid
                                columns={[
                                    { accessor: 'email', title: 'Email', render: (row: any) => (
                                        <span className="text-sm font-medium text-gray-900">{row.email}</span>
                                    )},
                                    { accessor: 'name', title: 'Name', render: (row: any) => (
                                        <span className="text-sm text-gray-600">
                                            {`${row.first_name || ''} ${row.last_name || ''}`.trim() || '—'}
                                        </span>
                                    )},
                                    { accessor: 'date_joined', title: 'Joined', render: (row: any) => (
                                        <span className="text-sm text-gray-500">{new Date(row.date_joined).toLocaleDateString()}</span>
                                    )},
                                ]}
                                data={stats.inactive_users}
                                title="Inactive User Accounts"
                                searchable={false}
                                rowsPerPage={10}
                            />
                        </div>
                    )}

                    {/* All clear message */}
                    {stats.no_role_users.length === 0 && stats.never_logged_users.length === 0 && stats.inactive_users.length === 0 && (
                        <div className="rounded-xl border border-gray-100 bg-white p-8 text-center shadow-sm">
                            <IconLock size={36} className="mx-auto mb-3 text-green-500" />
                            <h3 className="text-base font-semibold text-gray-800">All Clear</h3>
                            <p className="mt-1 text-sm text-gray-500">No security concerns detected. All users have roles and have logged in.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function HealthItem({ label, value, detail, status }: { label: string; value: number; detail: string; status: 'good' | 'warning' | 'critical' }) {
    const colors = {
        good: { bar: 'bg-green-500', text: 'text-green-600' },
        warning: { bar: 'bg-yellow-500', text: 'text-yellow-600' },
        critical: { bar: 'bg-red-500', text: 'text-red-600' },
    };
    const c = colors[status];
    return (
        <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{label}</span>
                <span className={`text-lg font-bold ${c.text}`}>{value}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div className={`h-full rounded-full ${c.bar} transition-all`} style={{ width: `${Math.min(value, 100)}%` }} />
            </div>
            <p className="mt-2 text-xs text-gray-400">{detail}</p>
        </div>
    );
}

function SecurityCard({ icon: Icon, title, count, status, description }: { icon: any; title: string; count: number; status: 'good' | 'warning' | 'critical'; description: string }) {
    const styles = {
        good: { iconColor: 'text-green-500', badgeColor: 'text-green-600' },
        warning: { iconColor: 'text-yellow-500', badgeColor: 'text-yellow-600' },
        critical: { iconColor: 'text-red-500', badgeColor: 'text-red-600' },
    };
    const s = styles[status];
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
                <Icon size={20} className={s.iconColor} />
                <span className={`text-xs font-semibold ${s.badgeColor}`}>
                    {count === 0 ? 'Clear' : `${count} found`}
                </span>
            </div>
            <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
            <p className="mt-1 text-xs text-gray-500">{description}</p>
        </div>
    );
}
