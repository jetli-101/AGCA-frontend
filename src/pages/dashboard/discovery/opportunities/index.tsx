import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchDiscoveries, fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import BreadCrumb from '@/components/BreadCrumb';
import { IconWorld, IconTarget, IconTrendingUp, IconMapPin } from '@tabler/icons-react';

export default function GlobalOpportunitiesPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { businesses, stats } = useSelector((state: RootState) => state.discovery);

    useEffect(() => {
        dispatch(fetchDiscoveries());
        dispatch(fetchDiscoveryStats());
    }, [dispatch]);

    const list = useMemo(() => (Array.isArray(businesses) ? businesses : []), [businesses]);
    const qualified = list.filter((b) => b.opportunity_score >= 70);

    const byCountry = useMemo(() => {
        const map: Record<string, { count: number; avgScore: number; total: number }> = {};
        list.forEach((b) => {
            if (!map[b.country]) map[b.country] = { count: 0, avgScore: 0, total: 0 };
            map[b.country].count++;
            map[b.country].total += b.opportunity_score;
        });
        return Object.entries(map)
            .map(([country, d]) => ({ country, count: d.count, avgScore: Math.round(d.total / d.count) }))
            .sort((a, b) => b.avgScore - a.avgScore);
    }, [list]);

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Global Opportunities</h1>
                <p className="mt-1 text-sm text-gray-500">High-potential business opportunities across all markets.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Opportunities" value={list.length} icon={IconWorld} color="text-blue-600" />
                <StatCard label="High Potential" value={qualified.length} icon={IconTarget} color="text-green-600" />
                <StatCard label="Countries" value={byCountry.length} icon={IconMapPin} color="text-orange-600" />
                <StatCard label="Avg Score" value={stats?.avg_opportunity_score ?? 0} icon={IconTrendingUp} color="text-purple-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Opportunity by Country</h3>
                    <div className="space-y-2">
                        {byCountry.map((c) => (
                            <div key={c.country} className="flex items-center justify-between rounded-lg border border-gray-50 p-3">
                                <span className="text-sm font-medium text-gray-800">{c.country}</span>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-gray-400">{c.count} businesses</span>
                                    <span className="text-sm font-bold" style={{ color: c.avgScore >= 70 ? '#16a34a' : c.avgScore >= 50 ? '#f59e0b' : 'var(--c-text-6b7280)' }}>
                                        {c.avgScore} avg
                                    </span>
                                </div>
                            </div>
                        ))}
                        {byCountry.length === 0 && <p className="text-sm text-gray-400">No opportunities yet</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Top Opportunities (Score 70+)</h3>
                    <div className="space-y-2">
                        {qualified.sort((a, b) => b.opportunity_score - a.opportunity_score).slice(0, 8).map((b) => (
                            <div key={b.id} className="flex items-center justify-between rounded-lg border border-gray-50 p-3">
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{b.name}</p>
                                    <p className="text-xs text-gray-400">{b.industry} &middot; {b.country}</p>
                                </div>
                                <span className="text-lg font-bold text-green-600">{b.opportunity_score}</span>
                            </div>
                        ))}
                        {qualified.length === 0 && <p className="text-sm text-gray-400">No high-potential opportunities yet</p>}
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
