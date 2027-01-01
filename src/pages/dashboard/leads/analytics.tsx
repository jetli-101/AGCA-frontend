import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchLeadStats } from '@/redux/slices/leadsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import Tab from '@/components/Tab';
import { useState } from 'react';
import {
    IconUsers, IconTarget, IconTrendingUp, IconCurrencyDollar,
    IconStar, IconCalendarEvent, IconCheck, IconX, IconAlertTriangle,
} from '@tabler/icons-react';
import {
    BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell,
} from 'recharts';

const SERIES_BLUE = '#257de0';
const SERIES_ORANGE = '#f47230';
const SERIES_AQUA = '#00b894';

const STATUS_COLORS: Record<string, string> = {
    new: '#3b82f6',
    contacted: '#f59e0b',
    qualified: '#22c55e',
    unqualified: '#6b7280',
    nurturing: '#8b5cf6',
    converted: '#10b981',
    lost: '#ef4444',
};

function formatLabel(str: string) {
    return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function LeadAnalyticsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { stats, statsLoading } = useSelector((state: RootState) => state.leads);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        dispatch(fetchLeadStats());
    }, [dispatch]);

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'sources', label: 'Sources & Industry' },
        { id: 'geography', label: 'Geography' },
    ];

    const formatCurrency = (value: number) => {
        if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
        return `$${value}`;
    };

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

            <div>
                <h1 className="text-2xl font-bold text-gray-900">Lead Analytics</h1>
                <p className="mt-1 text-sm text-gray-500">Insights into your lead pipeline and conversion performance.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                <StatCard label="Total Leads" value={stats?.total ?? 0} icon={IconUsers} color="text-blue-600" />
                <StatCard label="New" value={stats?.new ?? 0} icon={IconStar} color="text-purple-600" />
                <StatCard label="Qualified" value={stats?.qualified ?? 0} icon={IconTarget} color="text-green-600" />
                <StatCard label="Converted" value={stats?.converted ?? 0} icon={IconCheck} color="text-emerald-600" />
                <StatCard label="Lost" value={stats?.lost ?? 0} icon={IconX} color="text-rose-600" />
                <StatCard label="Pipeline" value={formatCurrency(stats?.total_value ?? 0)} icon={IconCurrencyDollar} color="text-orange-600" />
                <StatCard label="Conversion" value={`${stats?.conversion_rate ?? 0}%`} icon={IconTrendingUp} color="text-cyan-600" />
                <StatCard label="Overdue" value={stats?.overdue_follow_ups ?? 0} icon={IconAlertTriangle} alert={(stats?.overdue_follow_ups ?? 0) > 0} color="text-red-600" />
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
                    {/* Lead Acquisition Trend */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-1 text-sm font-semibold text-gray-800">Lead Acquisition (Last 30 Days)</h3>
                        <p className="mb-4 text-xs text-gray-400">{stats?.this_month ?? 0} leads this month</p>
                        {stats?.leads_by_day && stats.leads_by_day.length > 0 ? (
                            <div className="h-[280px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={stats.leads_by_day} margin={{ left: 0, right: 10 }}>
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
                                            formatter={(value: any) => [value, 'Leads']}
                                        />
                                        <Area type="monotone" dataKey="count" stroke={SERIES_BLUE} fill={SERIES_BLUE} fillOpacity={0.1} strokeWidth={2} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">No data yet</div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {/* Status Breakdown */}
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-1 text-sm font-semibold text-gray-800">Status Distribution</h3>
                            <p className="mb-4 text-xs text-gray-400">Leads by current status</p>
                            {stats?.by_status && stats.by_status.length > 0 ? (
                                <div className="h-[260px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={stats.by_status.map((s) => ({ name: formatLabel(s.status), count: s.count }))}
                                            layout="vertical"
                                            margin={{ left: 10, right: 30 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                            <XAxis type="number" allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                            <YAxis type="category" dataKey="name" width={100} tick={{ fill: '#191919', fontSize: 12 }} />
                                            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }} formatter={(value: any) => [value, 'Leads']} />
                                            <Bar dataKey="count" fill={SERIES_ORANGE} radius={[0, 4, 4, 0]} maxBarSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-[260px] items-center justify-center text-sm text-gray-400">No data</div>
                            )}
                        </div>

                        {/* Priority Breakdown */}
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-1 text-sm font-semibold text-gray-800">Priority Distribution</h3>
                            <p className="mb-4 text-xs text-gray-400">Leads by priority level</p>
                            {stats?.by_priority && stats.by_priority.length > 0 ? (
                                <div className="h-[260px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={stats.by_priority.map((p) => ({ name: formatLabel(p.priority), count: p.count }))}
                                            layout="vertical"
                                            margin={{ left: 10, right: 30 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                            <XAxis type="number" allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                            <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#191919', fontSize: 12 }} />
                                            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }} formatter={(value: any) => [value, 'Leads']} />
                                            <Bar dataKey="count" fill={SERIES_AQUA} radius={[0, 4, 4, 0]} maxBarSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-[260px] items-center justify-center text-sm text-gray-400">No data</div>
                            )}
                        </div>
                    </div>

                    {/* Monthly Trend */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-1 text-sm font-semibold text-gray-800">Monthly Trend (6 Months)</h3>
                        <p className="mb-4 text-xs text-gray-400">Lead acquisition over time</p>
                        {stats?.leads_by_month && stats.leads_by_month.length > 0 ? (
                            <div className="h-[280px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.leads_by_month.map((m) => ({ month: new Date(m.month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }), count: m.count }))} margin={{ left: 0, right: 10 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis dataKey="month" tick={{ fill: '#666', fontSize: 12 }} />
                                        <YAxis allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                        <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }} formatter={(value: any) => [value, 'Leads']} />
                                        <Bar dataKey="count" fill={SERIES_BLUE} radius={[4, 4, 0, 0]} maxBarSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">No data</div>
                        )}
                    </div>
                </div>
            )}

            {/* Sources & Industry Tab */}
            {activeTab === 'sources' && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {/* Source Breakdown */}
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-1 text-sm font-semibold text-gray-800">Lead Sources</h3>
                            <p className="mb-4 text-xs text-gray-400">Where your leads come from</p>
                            {stats?.by_source && stats.by_source.length > 0 ? (
                                <div className="h-[300px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={stats.by_source}
                                            layout="vertical"
                                            margin={{ left: 10, right: 30 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                            <XAxis type="number" allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                            <YAxis type="category" dataKey="name" width={120} tick={{ fill: '#191919', fontSize: 12 }} />
                                            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }} formatter={(value: any) => [value, 'Leads']} />
                                            <Bar dataKey="count" fill={SERIES_ORANGE} radius={[0, 4, 4, 0]} maxBarSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-[300px] items-center justify-center text-sm text-gray-400">No data</div>
                            )}
                        </div>

                        {/* Industry Breakdown */}
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-1 text-sm font-semibold text-gray-800">Industry Breakdown</h3>
                            <p className="mb-4 text-xs text-gray-400">Top industries by lead count</p>
                            {stats?.by_industry && stats.by_industry.length > 0 ? (
                                <div className="h-[300px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={stats.by_industry}
                                            layout="vertical"
                                            margin={{ left: 10, right: 30 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                            <XAxis type="number" allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                            <YAxis type="category" dataKey="industry" width={120} tick={{ fill: '#191919', fontSize: 12 }} />
                                            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }} formatter={(value: any) => [value, 'Leads']} />
                                            <Bar dataKey="count" fill={SERIES_AQUA} radius={[0, 4, 4, 0]} maxBarSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-[300px] items-center justify-center text-sm text-gray-400">No data</div>
                            )}
                        </div>
                    </div>

                    {/* Top Assignees */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-4 text-sm font-semibold text-gray-800">Top Assignees</h3>
                        <div className="divide-y divide-gray-100">
                            {(stats?.top_assignees || []).map((user, idx) => (
                                <div key={user.email} className="flex items-center justify-between py-3">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 text-xs font-medium text-gray-500">
                                            {idx + 1}
                                        </span>
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">{user.name}</p>
                                            <p className="text-xs text-gray-400">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-100">
                                            <div
                                                className="h-full rounded-full bg-gray-300 transition-all"
                                                style={{ width: `${stats?.top_assignees?.[0]?.count ? Math.round((user.count / stats.top_assignees[0].count) * 100) : 0}%` }}
                                            />
                                        </div>
                                        <span className="text-sm font-semibold text-gray-700">{user.count} leads</span>
                                    </div>
                                </div>
                            ))}
                            {(!stats?.top_assignees || stats.top_assignees.length === 0) && (
                                <p className="py-4 text-center text-sm text-gray-400">No assignees yet</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Geography Tab */}
            {activeTab === 'geography' && (
                <div className="space-y-5">
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-1 text-sm font-semibold text-gray-800">Leads by Country</h3>
                        <p className="mb-4 text-xs text-gray-400">Geographic distribution of leads</p>
                        {stats?.by_country && stats.by_country.length > 0 ? (
                            <div className="h-[350px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={stats.by_country}
                                        layout="vertical"
                                        margin={{ left: 10, right: 30 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                        <XAxis type="number" allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                        <YAxis type="category" dataKey="country" width={130} tick={{ fill: '#191919', fontSize: 12 }} />
                                        <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }} formatter={(value: any) => [value, 'Leads']} />
                                        <Bar dataKey="count" fill={SERIES_BLUE} radius={[0, 4, 4, 0]} maxBarSize={24} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex h-[350px] items-center justify-center text-sm text-gray-400">No data</div>
                        )}
                    </div>

                    {/* Status summary list */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-4 text-sm font-semibold text-gray-800">Pipeline Summary</h3>
                        <div className="divide-y divide-gray-100">
                            {(stats?.by_status || []).map((item) => {
                                const pct = stats && stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                                return (
                                    <div key={item.status} className="flex items-center justify-between py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[item.status] || '#6b7280' }} />
                                            <span className="text-sm font-medium text-gray-700">{formatLabel(item.status)}</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                                                <div className="h-full rounded-full bg-gray-300 transition-all" style={{ width: `${pct}%` }} />
                                            </div>
                                            <span className="w-10 text-right text-sm font-semibold text-gray-700">{item.count}</span>
                                            <span className="w-10 text-right text-xs text-gray-400">{pct}%</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({ label, value, icon: Icon, alert, color = 'text-gray-400' }: { label: string; value: string | number; icon: any; alert?: boolean; color?: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
                <Icon size={18} className={alert ? 'text-red-500' : color} />
            </div>
            <p className={`text-xl font-bold ${alert ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}
