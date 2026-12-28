import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchLeadStats } from '@/redux/slices/leadsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import { IconTarget, IconTrendingUp, IconUsers, IconChartBar } from '@tabler/icons-react';

export default function LeadPerformancePage() {
    const dispatch = useDispatch<AppDispatch>();
    const leadStats = useSelector((state: RootState) => state.leads.stats);

    useEffect(() => { dispatch(fetchLeadStats()); }, [dispatch]);

    const conversionRate = leadStats?.conversion_rate ?? 0;

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Lead Performance</h1>
                <p className="mt-1 text-sm text-gray-500">Track lead conversion metrics, source performance, and pipeline velocity.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Leads" value={leadStats?.total ?? 0} icon={IconUsers} color="text-blue-600" />
                <StatCard label="Converted" value={leadStats?.converted ?? 0} icon={IconTarget} color="text-green-600" />
                <StatCard label="Conversion Rate" value={`${conversionRate}%`} icon={IconTrendingUp} color="text-orange-600" />
                <StatCard label="This Month" value={leadStats?.this_month ?? 0} icon={IconChartBar} color="text-purple-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">By Status</h3>
                    <div className="space-y-2">
                        {(leadStats?.by_status || []).map((s: any) => (
                            <div key={s.status} className="flex items-center justify-between rounded-lg border border-gray-50 px-3 py-2">
                                <span className="text-sm capitalize text-gray-700">{s.status}</span>
                                <span className="text-sm font-bold text-gray-700">{s.count}</span>
                            </div>
                        ))}
                        {(!leadStats?.by_status || leadStats.by_status.length === 0) && <p className="text-sm text-gray-400">No data</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">By Source</h3>
                    <div className="space-y-2">
                        {(leadStats?.by_source || []).map((s: any) => (
                            <div key={s.name} className="flex items-center justify-between rounded-lg border border-gray-50 px-3 py-2">
                                <span className="text-sm text-gray-700">{s.name || 'Unknown'}</span>
                                <div className="flex items-center gap-2">
                                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100">
                                        <div className="h-full rounded-full bg-orange-500" style={{ width: `${(s.count / (leadStats?.total || 1)) * 100}%` }} />
                                    </div>
                                    <span className="text-xs font-bold text-gray-600">{s.count}</span>
                                </div>
                            </div>
                        ))}
                        {(!leadStats?.by_source || leadStats.by_source.length === 0) && <p className="text-sm text-gray-400">No data</p>}
                    </div>
                </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">By Priority</h3>
                    <div className="space-y-2">
                        {(leadStats?.by_priority || []).map((p: any) => {
                            const colors: Record<string, string> = { urgent: 'bg-red-500', high: 'bg-orange-500', medium: 'bg-yellow-500', low: 'bg-gray-400' };
                            return (
                                <div key={p.priority} className="flex items-center justify-between rounded-lg border border-gray-50 px-3 py-2">
                                    <div className="flex items-center gap-2">
                                        <div className={`h-2 w-2 rounded-full ${colors[p.priority] || 'bg-gray-300'}`} />
                                        <span className="text-sm capitalize text-gray-700">{p.priority}</span>
                                    </div>
                                    <span className="text-sm font-bold text-gray-700">{p.count}</span>
                                </div>
                            );
                        })}
                        {(!leadStats?.by_priority || leadStats.by_priority.length === 0) && <p className="text-sm text-gray-400">No data</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Top Assignees</h3>
                    <div className="space-y-2">
                        {(leadStats?.top_assignees || []).slice(0, 6).map((a: any) => (
                            <div key={a.email} className="flex items-center justify-between rounded-lg border border-gray-50 px-3 py-2">
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{a.name}</p>
                                    <p className="text-xs text-gray-400">{a.email}</p>
                                </div>
                                <span className="text-sm font-bold text-gray-700">{a.count} leads</span>
                            </div>
                        ))}
                        {(!leadStats?.top_assignees || leadStats.top_assignees.length === 0) && <p className="text-sm text-gray-400">No data</p>}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color = 'text-gray-400' }: { label: string; value: string | number; icon: any; color?: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2"><Icon size={18} className={color} /></div>
            <p className="text-xl font-bold text-gray-900">{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}
