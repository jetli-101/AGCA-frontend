import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAuditLogs, fetchAuditLogStats } from '@/redux/slices/auditLogSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import BreadCrumb from '@/components/BreadCrumb';
import { DefaultButton } from '@/components/Buttons';
import { SelectInput } from '@/components/Forms';
import Tab from '@/components/Tab';
import {
    IconClock, IconDatabase, IconUser, IconEye,
    IconActivity, IconShieldCheck, IconFileAnalytics, IconLoader2,
    IconFilter, IconX, IconUsers, IconCategory, IconCalendar,
    IconArrowUp, IconArrowDown,
} from '@tabler/icons-react';
import {
    BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const SERIES_BLUE = '#257de0';
const SERIES_ORANGE = '#f47230';
const SERIES_AQUA = '#00b894';

const ACTION_ICONS: Record<string, string> = {
    create: 'text-green-600',
    update: 'text-blue-600',
    delete: 'text-red-600',
    login: 'text-purple-600',
    logout: 'text-gray-500',
    password_change: 'text-yellow-600',
    role_change: 'text-orange-600',
    permission_change: 'text-indigo-600',
    export: 'text-teal-600',
    system: 'text-gray-500',
};

const ACTION_OPTIONS = [
    { value: 'create', label: 'Create' },
    { value: 'update', label: 'Update' },
    { value: 'delete', label: 'Delete' },
    { value: 'login', label: 'Login' },
    { value: 'logout', label: 'Logout' },
    { value: 'password_change', label: 'Password Change' },
    { value: 'role_change', label: 'Role Change' },
    { value: 'permission_change', label: 'Permission Change' },
    { value: 'system', label: 'System' },
];

function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });
}

function formatTimeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatActionLabel(action: string) {
    return action.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AuditLogsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { logs, stats, loading } = useSelector((state: RootState) => state.auditLogs);

    const [viewOpen, setViewOpen] = useState(false);
    const [selectedLog, setSelectedLog] = useState<any>(null);
    const [filterAction, setFilterAction] = useState<any>(null);
    const [filterEntity, setFilterEntity] = useState('');
    const [activeTab, setActiveTab] = useState('logs');

    useEffect(() => {
        dispatch(fetchAuditLogs(undefined));
        dispatch(fetchAuditLogStats());
    }, [dispatch]);

    const handleFilter = () => {
        const params: Record<string, string> = {};
        if (filterAction) params.action_type = filterAction.value;
        if (filterEntity) params.entity_name = filterEntity;
        dispatch(fetchAuditLogs(params));
    };

    const clearFilters = () => {
        setFilterAction(null);
        setFilterEntity('');
        dispatch(fetchAuditLogs(undefined));
    };

    const handleRefresh = () => {
        clearFilters();
        dispatch(fetchAuditLogStats());
    };

    const logList = Array.isArray(logs) ? logs : [];

    const entityOptions = useMemo(() => {
        const entities = new Set(logList.map((l: any) => l.entity_name).filter(Boolean));
        return Array.from(entities).map((e) => ({ value: e, label: e }));
    }, [logList]);

    const tabs = [
        { id: 'logs', label: 'All Logs' },
        { id: 'analytics', label: 'Analytics' },
        { id: 'users', label: 'User Activity' },
    ];

    const columns: Column[] = [
        {
            accessor: 'user_name', title: 'User',
            render: (row: any) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200">
                        <IconUser className="h-3.5 w-3.5 text-gray-400" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800">{row.user_name}</p>
                        {row.user_email && <p className="text-xs text-gray-400">{row.user_email}</p>}
                    </div>
                </div>
            ),
        },
        {
            accessor: 'action_type', title: 'Action',
            render: (row: any) => (
                <span className={`text-xs font-semibold uppercase ${ACTION_ICONS[row.action_type] || 'text-gray-500'}`}>
                    {formatActionLabel(row.action_type)}
                </span>
            ),
        },
        {
            accessor: 'entity_name', title: 'Entity',
            render: (row: any) => (
                <div>
                    <span className="text-sm font-medium text-gray-700">{row.entity_name}</span>
                    {row.entity_id && <span className="ml-1.5 text-xs text-gray-400">#{row.entity_id.substring(0, 8)}</span>}
                </div>
            ),
        },
        {
            accessor: 'description', title: 'Description',
            render: (row: any) => <span className="max-w-xs truncate text-sm text-gray-500">{row.description || '—'}</span>,
        },
        {
            accessor: 'ip_address', title: 'IP',
            render: (row: any) => <code className="text-xs text-gray-500">{row.ip_address || '—'}</code>,
        },
        {
            accessor: 'created_at', title: 'Time',
            render: (row: any) => (
                <div>
                    <p className="text-sm text-gray-600">{formatTimeAgo(row.created_at)}</p>
                    <p className="text-[10px] text-gray-400">{formatDate(row.created_at)}</p>
                </div>
            ),
        },
    ];

    const actions = (row: any) => (
        <button
            onClick={() => { setSelectedLog(row); setViewOpen(true); }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
            <IconEye size={16} /> View Details
        </button>
    );

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
                    <p className="mt-1 text-sm text-gray-500">Track all system activities, user actions, and changes.</p>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <StatCard label="Total Events" value={stats?.total ?? 0} icon={IconFileAnalytics} color="text-blue-600" />
                <StatCard label="Today" value={stats?.today ?? 0} icon={IconCalendar} change={stats && stats.today > 0 ? 'up' : undefined} color="text-green-600" />
                <StatCard label="This Week" value={stats?.this_week ?? 0} icon={IconActivity} color="text-purple-600" />
                <StatCard label="This Month" value={stats?.this_month ?? 0} icon={IconClock} color="text-orange-600" />
                <StatCard label="Active Users" value={stats?.unique_users ?? 0} icon={IconUsers} color="text-cyan-600" />
                <StatCard label="Entity Types" value={stats?.unique_entities ?? 0} icon={IconCategory} color="text-rose-600" />
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <div className="flex gap-0">
                    {tabs.map((tab) => (
                        <Tab key={tab.id} label={tab.label} isActive={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} />
                    ))}
                </div>
            </div>

            {/* All Logs Tab */}
            {activeTab === 'logs' && (
                <div className="space-y-4">
                    {/* Filters */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="w-48">
                            <SelectInput
                                label="Action Type"
                                options={ACTION_OPTIONS}
                                value={filterAction}
                                onChange={(val: any) => setFilterAction(val)}
                                placeholder="All actions"
                                isClearable
                            />
                        </div>
                        <div className="w-48">
                            <SelectInput
                                label="Entity"
                                options={entityOptions}
                                value={filterEntity ? { value: filterEntity, label: filterEntity } : null}
                                onChange={(val: any) => setFilterEntity(val?.value || '')}
                                placeholder="All entities"
                                isClearable
                            />
                        </div>
                        <div className="flex gap-2">
                            <DefaultButton variant="primary" size="sm" icon={<IconFilter size={14} />} onClick={handleFilter}>Apply</DefaultButton>
                            {(filterAction || filterEntity) && (
                                <DefaultButton variant="outline" size="sm" icon={<IconX size={14} />} onClick={clearFilters}>Clear</DefaultButton>
                            )}
                        </div>
                    </div>

                    <DataGrid
                        columns={columns}
                        data={logList}
                        title="System Audit Logs"
                        loading={loading}
                        onRefresh={handleRefresh}
                        actions={actions}
                        idAccessor="id"
                    />
                </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
                <div className="space-y-5">
                    {/* Activity Trend */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-1 text-sm font-semibold text-gray-800">Activity Trend (Last 30 Days)</h3>
                        <p className="mb-4 text-xs text-gray-400">{stats?.this_month ?? 0} events this month</p>
                        {stats?.activity_by_day && stats.activity_by_day.length > 0 ? (
                            <div className="h-[280px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={stats.activity_by_day} margin={{ left: 0, right: 10 }}>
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
                                            formatter={(value: any) => [value, 'Events']}
                                        />
                                        <Area type="monotone" dataKey="count" stroke={SERIES_BLUE} fill={SERIES_BLUE} fillOpacity={0.1} strokeWidth={2} name="Events" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">No activity data yet</div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {/* Actions Breakdown */}
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-1 text-sm font-semibold text-gray-800">Actions Breakdown</h3>
                            <p className="mb-4 text-xs text-gray-400">{stats?.by_action?.length ?? 0} action types recorded</p>
                            {stats?.by_action && stats.by_action.length > 0 ? (
                                <div className="h-[260px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={stats.by_action.map((a) => ({ name: formatActionLabel(a.action_type), count: a.count }))}
                                            layout="vertical"
                                            margin={{ left: 10, right: 30 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                            <XAxis type="number" allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                            <YAxis type="category" dataKey="name" width={120} tick={{ fill: '#191919', fontSize: 12 }} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }}
                                                formatter={(value: any) => [value, 'Events']}
                                            />
                                            <Bar dataKey="count" fill={SERIES_ORANGE} radius={[0, 4, 4, 0]} maxBarSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-[260px] items-center justify-center text-sm text-gray-400">No data</div>
                            )}
                        </div>

                        {/* Entity Breakdown */}
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-1 text-sm font-semibold text-gray-800">Entity Breakdown</h3>
                            <p className="mb-4 text-xs text-gray-400">Top entities by event count</p>
                            {stats?.by_entity && stats.by_entity.length > 0 ? (
                                <div className="h-[260px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={stats.by_entity.map((e) => ({ name: e.entity_name, count: e.count }))}
                                            layout="vertical"
                                            margin={{ left: 10, right: 30 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                            <XAxis type="number" allowDecimals={false} tick={{ fill: '#666', fontSize: 12 }} />
                                            <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#191919', fontSize: 12 }} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: 8, border: '1px solid var(--c-border-e5e7eb)', fontSize: 13 }}
                                                formatter={(value: any) => [value, 'Events']}
                                            />
                                            <Bar dataKey="count" fill={SERIES_AQUA} radius={[0, 4, 4, 0]} maxBarSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-[260px] items-center justify-center text-sm text-gray-400">No data</div>
                            )}
                        </div>
                    </div>

                    {/* Action type details list */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-4 text-sm font-semibold text-gray-800">Action Type Summary</h3>
                        <div className="divide-y divide-gray-100">
                            {(stats?.by_action || []).map((item) => {
                                const pct = stats && stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                                return (
                                    <div key={item.action_type} className="flex items-center justify-between py-3">
                                        <div className="flex items-center gap-3">
                                            <span className={`text-xs font-semibold uppercase ${ACTION_ICONS[item.action_type] || 'text-gray-500'}`}>
                                                {formatActionLabel(item.action_type)}
                                            </span>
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
                            {(!stats?.by_action || stats.by_action.length === 0) && (
                                <p className="py-4 text-center text-sm text-gray-400">No actions recorded yet</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* User Activity Tab */}
            {activeTab === 'users' && (
                <div className="space-y-5">
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-4 text-sm font-semibold text-gray-800">Most Active Users</h3>
                        <div className="divide-y divide-gray-100">
                            {(stats?.top_users || []).map((user, idx) => (
                                <div key={user.user_email} className="flex items-center justify-between py-3">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 text-xs font-medium text-gray-500">
                                            {idx + 1}
                                        </span>
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">{user.user_name}</p>
                                            <p className="text-xs text-gray-400">{user.user_email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-100">
                                            <div
                                                className="h-full rounded-full bg-gray-300 transition-all"
                                                style={{
                                                    width: `${stats?.top_users?.[0]?.count ? Math.round((user.count / stats.top_users[0].count) * 100) : 0}%`,
                                                }}
                                            />
                                        </div>
                                        <span className="text-sm font-semibold text-gray-700">{user.count} events</span>
                                    </div>
                                </div>
                            ))}
                            {(!stats?.top_users || stats.top_users.length === 0) && (
                                <p className="py-4 text-center text-sm text-gray-400">No user activity recorded yet</p>
                            )}
                        </div>
                    </div>

                    {/* Per-entity breakdown */}
                    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <h3 className="mb-4 text-sm font-semibold text-gray-800">Entity Activity</h3>
                        <div className="divide-y divide-gray-100">
                            {(stats?.by_entity || []).map((entity) => {
                                const pct = stats && stats.total > 0 ? Math.round((entity.count / stats.total) * 100) : 0;
                                return (
                                    <div key={entity.entity_name} className="flex items-center justify-between py-3">
                                        <div className="flex items-center gap-2.5">
                                            <IconDatabase size={16} className="text-gray-400" />
                                            <span className="text-sm font-medium text-gray-700">{entity.entity_name}</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                                                <div className="h-full rounded-full bg-gray-300 transition-all" style={{ width: `${pct}%` }} />
                                            </div>
                                            <span className="w-10 text-right text-sm font-semibold text-gray-700">{entity.count}</span>
                                            <span className="w-10 text-right text-xs text-gray-400">{pct}%</span>
                                        </div>
                                    </div>
                                );
                            })}
                            {(!stats?.by_entity || stats.by_entity.length === 0) && (
                                <p className="py-4 text-center text-sm text-gray-400">No entity activity yet</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            <Modal isOpen={viewOpen} onClose={() => { setViewOpen(false); setSelectedLog(null); }} title="Audit Log Details" maxWidth="40rem">
                {selectedLog && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                            <DetailField label="User" value={selectedLog.user_name} sub={selectedLog.user_email} />
                            <DetailField
                                label="Action"
                                value={formatActionLabel(selectedLog.action_type)}
                                valueClass={ACTION_ICONS[selectedLog.action_type] || 'text-gray-700'}
                            />
                            <DetailField label="Entity" value={selectedLog.entity_name} />
                            <DetailField label="Entity ID" value={selectedLog.entity_id || '—'} mono />
                            <DetailField label="IP Address" value={selectedLog.ip_address || '—'} mono />
                            <DetailField label="Date" value={formatDate(selectedLog.created_at)} />
                        </div>

                        <div>
                            <p className="mb-1 text-xs font-medium text-gray-400">Description</p>
                            <p className="text-sm text-gray-700">{selectedLog.description || 'No description'}</p>
                        </div>

                        {selectedLog.user_agent && (
                            <div>
                                <p className="mb-1 text-xs font-medium text-gray-400">User Agent</p>
                                <p className="break-all text-xs text-gray-500">{selectedLog.user_agent}</p>
                            </div>
                        )}

                        {selectedLog.old_values && (
                            <div>
                                <p className="mb-1 text-xs font-medium text-gray-400">Previous Values</p>
                                <pre className="overflow-auto rounded-lg border border-gray-100 p-3 text-xs text-gray-600">
                                    {JSON.stringify(selectedLog.old_values, null, 2)}
                                </pre>
                            </div>
                        )}

                        {selectedLog.new_values && (
                            <div>
                                <p className="mb-1 text-xs font-medium text-gray-400">New Values</p>
                                <pre className="overflow-auto rounded-lg border border-gray-100 p-3 text-xs text-gray-600">
                                    {JSON.stringify(selectedLog.new_values, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, change, color = 'text-gray-400' }: { label: string; value: number; icon: any; change?: 'up' | 'down'; color?: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
                <Icon size={18} className={color} />
                {change === 'up' && <IconArrowUp size={14} className="text-green-500" />}
                {change === 'down' && <IconArrowDown size={14} className="text-red-500" />}
            </div>
            <p className="text-xl font-bold text-gray-900">{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}

function DetailField({ label, value, sub, mono, valueClass }: { label: string; value: string; sub?: string; mono?: boolean; valueClass?: string }) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-400">{label}</p>
            <p className={`mt-0.5 text-sm font-medium ${valueClass || 'text-gray-800'} ${mono ? 'font-mono' : ''}`}>{value}</p>
            {sub && <p className="text-xs text-gray-400">{sub}</p>}
        </div>
    );
}
