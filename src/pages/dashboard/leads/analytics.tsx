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
                                            contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }}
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
                                            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }} formatter={(value: any) => [value, 'Leads']} />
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
                                            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }} formatter={(value: any) => [value, 'Leads']} />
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
                                        <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }} formatter={(value: any) => [value, 'Leads']} />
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

