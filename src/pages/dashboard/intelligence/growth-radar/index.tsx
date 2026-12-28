import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchDiscoveries, fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import BreadCrumb from '@/components/BreadCrumb';
import { IconRadar, IconTarget, IconTrendingUp, IconBuildingFactory2 } from '@tabler/icons-react';

export default function GrowthRadarPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { businesses, stats } = useSelector((state: RootState) => state.discovery);

    useEffect(() => {
        dispatch(fetchDiscoveries());
        dispatch(fetchDiscoveryStats());
    }, [dispatch]);

    const list = useMemo(() => (Array.isArray(businesses) ? businesses : []), [businesses]);
    const growing = list.filter((b) => b.opportunity_score >= 60);
    const withSignals = list.filter((b) => (b.signal_count || 0) > 0);

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Business Growth Radar</h1>
                <p className="mt-1 text-sm text-gray-500">Track high-growth businesses and emerging opportunities.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="On Radar" value={list.length} icon={IconRadar} color="text-blue-600" />
                <StatCard label="High Growth" value={growing.length} icon={IconTrendingUp} color="text-green-600" />
                <StatCard label="With Signals" value={withSignals.length} icon={IconTarget} color="text-orange-600" />
                <StatCard label="Avg Score" value={stats?.avg_opportunity_score ?? 0} icon={IconBuildingFactory2} color="text-purple-600" />
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Growth Radar — Businesses with Active Signals</h3>
                <div className="space-y-2">
                    {withSignals.sort((a, b) => b.opportunity_score - a.opportunity_score).slice(0, 12).map((b) => (
                        <div key={b.id} className="flex items-center justify-between rounded-lg border border-gray-50 p-3 hover:bg-gray-50">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200">
                                    <IconRadar size={16} className="text-orange-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{b.name}</p>
                                    <p className="text-xs text-gray-400">{b.industry} &middot; {b.country}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-xs text-gray-400">Signals</p>
                                    <p className="text-sm font-bold text-orange-600">{b.signal_count}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400">Score</p>
                                    <p className="text-sm font-bold" style={{ color: b.opportunity_score >= 70 ? '#16a34a' : '#f59e0b' }}>{b.opportunity_score}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                    {withSignals.length === 0 && <p className="text-sm text-gray-400">No businesses with active signals yet</p>}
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
