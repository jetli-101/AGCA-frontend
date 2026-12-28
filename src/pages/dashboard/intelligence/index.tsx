import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchDiscoveries, fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconRadar, IconTarget, IconTrendingUp, IconMapPin,
    IconBuildingFactory2, IconChartBar, IconArrowUpRight,
} from '@tabler/icons-react';

export default function IntelligencePage() {
    const dispatch = useDispatch<AppDispatch>();
    const { businesses, stats, loading } = useSelector((state: RootState) => state.discovery);

    useEffect(() => {
        dispatch(fetchDiscoveries());
        dispatch(fetchDiscoveryStats());
    }, [dispatch]);

    const list = useMemo(() => (Array.isArray(businesses) ? businesses : []), [businesses]);

    const byCountry = useMemo(() => {
        const map: Record<string, number> = {};
        list.forEach((b) => { map[b.country] = (map[b.country] || 0) + 1; });
        return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8);
    }, [list]);

    const byIndustry = useMemo(() => {
        const map: Record<string, number> = {};
        list.forEach((b) => { map[b.industry] = (map[b.industry] || 0) + 1; });
        return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8);
    }, [list]);

    const hotOpportunities = useMemo(() =>
        [...list].sort((a, b) => b.opportunity_score - a.opportunity_score).slice(0, 5),
    [list]);

    const avgScore = stats?.avg_opportunity_score ?? 0;
    const qualified = stats?.qualified ?? 0;
    const totalSignals = stats?.total_signals ?? 0;

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Market Intelligence</h1>
                <p className="mt-1 text-sm text-gray-500">Global business landscape analysis and growth radar.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Markets" value={byCountry.length} icon={IconMapPin} color="text-blue-600" />
                <StatCard label="Qualified" value={qualified} icon={IconTarget} color="text-green-600" />
                <StatCard label="Buying Signals" value={totalSignals} icon={IconRadar} color="text-orange-600" />
                <StatCard label="Avg Score" value={avgScore} icon={IconTrendingUp} color="text-purple-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Top Markets by Country</h3>
                    <div className="space-y-3">
                        {byCountry.map(([country, count]) => (
                            <div key={country} className="flex items-center justify-between">
                                <span className="text-sm font-medium text-gray-700">{country}</span>
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                                        <div className="h-full rounded-full bg-blue-500" style={{ width: `${(count / (byCountry[0]?.[1] || 1)) * 100}%` }} />
                                    </div>
                                    <span className="w-8 text-right text-xs font-bold text-gray-600">{count}</span>
                                </div>
                            </div>
                        ))}
                        {byCountry.length === 0 && <p className="text-sm text-gray-400">No data yet</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Industries Breakdown</h3>
                    <div className="space-y-3">
                        {byIndustry.map(([industry, count]) => (
                            <div key={industry} className="flex items-center justify-between">
                                <span className="text-sm font-medium text-gray-700">{industry}</span>
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                                        <div className="h-full rounded-full bg-orange-500" style={{ width: `${(count / (byIndustry[0]?.[1] || 1)) * 100}%` }} />
                                    </div>
                                    <span className="w-8 text-right text-xs font-bold text-gray-600">{count}</span>
                                </div>
                            </div>
                        ))}
                        {byIndustry.length === 0 && <p className="text-sm text-gray-400">No data yet</p>}
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Hot Opportunities</h3>
                <div className="space-y-2">
                    {hotOpportunities.map((b) => (
                        <div key={b.id} className="flex items-center justify-between rounded-lg border border-gray-50 p-3 hover:bg-gray-50">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200">
                                    <IconBuildingFactory2 size={16} className="text-gray-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{b.name}</p>
                                    <p className="text-xs text-gray-400">{b.industry} &middot; {b.country}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <p className="text-lg font-bold" style={{ color: b.opportunity_score >= 80 ? '#16a34a' : b.opportunity_score >= 60 ? '#f59e0b' : '#3b82f6' }}>
                                        {b.opportunity_score}
                                    </p>
                                    <p className="text-xs text-gray-400">score</p>
                                </div>
                                <IconArrowUpRight size={16} className="text-gray-300" />
                            </div>
                        </div>
                    ))}
                    {hotOpportunities.length === 0 && <p className="text-sm text-gray-400">No opportunities discovered yet</p>}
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
