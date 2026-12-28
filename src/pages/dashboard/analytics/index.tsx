import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchLeadStats } from '@/redux/slices/leadsSlice';
import { fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconChartPie, IconTarget, IconUsers, IconTrendingUp,
} from '@tabler/icons-react';

export default function BusinessAnalyticsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const leadStats = useSelector((state: RootState) => state.leads.stats);
    const discoveryStats = useSelector((state: RootState) => state.discovery.stats);

    useEffect(() => {
        dispatch(fetchLeadStats());
        dispatch(fetchDiscoveryStats());
    }, [dispatch]);

    const funnelSteps = useMemo(() => [
        { label: 'Discovered', value: discoveryStats?.total ?? 0, color: '#3b82f6' },
        { label: 'Qualified', value: discoveryStats?.qualified ?? 0, color: '#8b5cf6' },
        { label: 'Leads', value: leadStats?.total ?? 0, color: '#f59e0b' },
        { label: 'Converted', value: leadStats?.converted ?? 0, color: '#16a34a' },
    ], [leadStats, discoveryStats]);

    const maxFunnel = Math.max(...funnelSteps.map((s) => s.value), 1);

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Business Analytics</h1>
                <p className="mt-1 text-sm text-gray-500">Track business development performance and conversion funnels.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Discoveries" value={discoveryStats?.total ?? 0} icon={IconChartPie} color="text-blue-600" />
                <StatCard label="Qualified Leads" value={discoveryStats?.qualified ?? 0} icon={IconTarget} color="text-green-600" />
                <StatCard label="Total Leads" value={leadStats?.total ?? 0} icon={IconUsers} color="text-orange-600" />
                <StatCard label="Converted" value={leadStats?.converted ?? 0} icon={IconTrendingUp} color="text-purple-600" />
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-6 text-sm font-semibold uppercase text-gray-400">Conversion Funnel</h3>
                <div className="flex items-end gap-4">
                    {funnelSteps.map((step) => (
                        <div key={step.label} className="flex flex-1 flex-col items-center gap-2">
                            <span className="text-lg font-bold text-gray-900">{step.value}</span>
                            <div className="w-full overflow-hidden rounded-t-lg" style={{ height: `${Math.max((step.value / maxFunnel) * 160, 20)}px`, backgroundColor: step.color, opacity: 0.85 }} />
                            <span className="text-xs font-medium text-gray-500">{step.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Lead Sources</h3>
                    <div className="space-y-3">
                        {(leadStats?.by_source || []).slice(0, 6).map((s: any) => (
                            <div key={s.source} className="flex items-center justify-between">
                                <span className="text-sm text-gray-700">{s.source || 'Unknown'}</span>
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-20 overflow-hidden rounded-full bg-gray-100">
                                        <div className="h-full rounded-full bg-orange-500" style={{ width: `${(s.count / (leadStats?.total || 1)) * 100}%` }} />
                                    </div>
                                    <span className="text-xs font-bold text-gray-600">{s.count}</span>
                                </div>
                            </div>
                        ))}
                        {(!leadStats?.by_source || leadStats.by_source.length === 0) && <p className="text-sm text-gray-400">No data yet</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Discovery Channels</h3>
                    <div className="space-y-3">
                        {(discoveryStats?.by_country || []).slice(0, 6).map((c: any) => (
                            <div key={c.country} className="flex items-center justify-between">
                                <span className="text-sm text-gray-700">{c.country}</span>
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-20 overflow-hidden rounded-full bg-gray-100">
                                        <div className="h-full rounded-full bg-blue-500" style={{ width: `${(c.count / (discoveryStats?.total || 1)) * 100}%` }} />
                                    </div>
                                    <span className="text-xs font-bold text-gray-600">{c.count}</span>
                                </div>
                            </div>
                        ))}
                        {(!discoveryStats?.by_country || discoveryStats.by_country.length === 0) && <p className="text-sm text-gray-400">No data yet</p>}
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
