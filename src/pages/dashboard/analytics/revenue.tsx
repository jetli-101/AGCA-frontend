import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchClients, fetchClientStats } from '@/redux/slices/clientSlice';
import { fetchDealStats } from '@/redux/slices/pipelineSlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconCurrencyDollar, IconChartBar, IconTrendingUp, IconReceipt,
} from '@tabler/icons-react';

export default function RevenueAnalyticsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const clientStats = useSelector((state: RootState) => state.clients.stats);
    const dealStats = useSelector((state: RootState) => state.pipeline.stats);
    const clients = useSelector((state: RootState) => state.clients.clients);

    useEffect(() => {
        dispatch(fetchClients());
        dispatch(fetchClientStats());
        dispatch(fetchDealStats());
    }, [dispatch]);

    const clientList = useMemo(() => (Array.isArray(clients) ? clients : []), [clients]);

    const totalContract = clientStats?.total_contract_value ?? 0;
    const pipelineValue = dealStats?.total_value ?? 0;

    const byTier = useMemo(() => {
        const map: Record<string, { count: number; value: number }> = {};
        clientList.forEach((c: any) => {
            if (!map[c.tier]) map[c.tier] = { count: 0, value: 0 };
            map[c.tier].count++;
            map[c.tier].value += parseFloat(c.contract_value || '0');
        });
        return Object.entries(map).sort((a, b) => b[1].value - a[1].value);
    }, [clientList]);

    const topClients = useMemo(() =>
        [...clientList].sort((a: any, b: any) => parseFloat(b.contract_value || '0') - parseFloat(a.contract_value || '0')).slice(0, 6),
    [clientList]);

    const fmt = (n: number) => n >= 1000000 ? `$${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `$${(n / 1000).toFixed(0)}K` : `$${n.toFixed(0)}`;

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Revenue Analytics</h1>
                <p className="mt-1 text-sm text-gray-500">Track contract values, pipeline revenue, and client tier distribution.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Contracts" value={fmt(totalContract)} icon={IconCurrencyDollar} color="text-green-600" />
                <StatCard label="Pipeline Value" value={fmt(pipelineValue)} icon={IconChartBar} color="text-blue-600" />
                <StatCard label="Active Clients" value={clientStats?.active ?? 0} icon={IconTrendingUp} color="text-orange-600" />
                <StatCard label="Avg Health" value={`${clientStats?.avg_health_score ?? 0}%`} icon={IconReceipt} color="text-purple-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Revenue by Client Tier</h3>
                    <div className="space-y-3">
                        {byTier.map(([tier, data]) => (
                            <div key={tier} className="rounded-lg border border-gray-50 p-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold capitalize text-gray-800">{tier}</span>
                                    <span className="text-sm font-bold text-green-600">{fmt(data.value)}</span>
                                </div>
                                <div className="mt-1 text-xs text-gray-400">{data.count} client{data.count !== 1 ? 's' : ''}</div>
                            </div>
                        ))}
                        {byTier.length === 0 && <p className="text-sm text-gray-400">No data yet</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Top Clients by Contract Value</h3>
                    <div className="space-y-2">
                        {topClients.map((c: any) => (
                            <div key={c.id} className="flex items-center justify-between rounded-lg border border-gray-50 p-3">
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{c.company_name || c.company?.name || 'Unknown'}</p>
                                    <p className="text-xs capitalize text-gray-400">{c.tier} &middot; {c.status}</p>
                                </div>
                                <span className="text-sm font-bold text-gray-900">{fmt(parseFloat(c.contract_value || '0'))}</span>
                            </div>
                        ))}
                        {topClients.length === 0 && <p className="text-sm text-gray-400">No clients yet</p>}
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
