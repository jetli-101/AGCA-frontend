import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchDiscoveries, fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconChartBar, IconWorld, IconBuildingFactory2, IconTrendingUp,
} from '@tabler/icons-react';

export default function IndustryInsightsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { businesses, stats } = useSelector((state: RootState) => state.discovery);

    useEffect(() => {
        dispatch(fetchDiscoveries());
        dispatch(fetchDiscoveryStats());
    }, [dispatch]);

    const list = useMemo(() => (Array.isArray(businesses) ? businesses : []), [businesses]);

    const industryData = useMemo(() => {
        const map: Record<string, { count: number; avgScore: number; totalScore: number; qualified: number; countries: Set<string>; signals: number }> = {};
        list.forEach((b) => {
            if (!b.industry) return;
            if (!map[b.industry]) map[b.industry] = { count: 0, avgScore: 0, totalScore: 0, qualified: 0, countries: new Set(), signals: 0 };
            const d = map[b.industry];
            d.count++;
            d.totalScore += b.opportunity_score;
            if (b.status === 'qualified') d.qualified++;
            d.countries.add(b.country);
            d.signals += b.signal_count || 0;
        });
        return Object.entries(map)
            .map(([industry, d]) => ({ industry, ...d, avgScore: Math.round(d.totalScore / d.count), countryCount: d.countries.size }))
            .sort((a, b) => b.count - a.count);
    }, [list]);

    const countryData = useMemo(() => {
        const map: Record<string, { count: number; avgScore: number; totalScore: number; industries: Set<string> }> = {};
        list.forEach((b) => {
            if (!b.country) return;
            if (!map[b.country]) map[b.country] = { count: 0, avgScore: 0, totalScore: 0, industries: new Set() };
            const d = map[b.country];
            d.count++;
            d.totalScore += b.opportunity_score;
            if (b.industry) d.industries.add(b.industry);
        });
        return Object.entries(map)
            .map(([country, d]) => ({ country, ...d, avgScore: Math.round(d.totalScore / d.count), industryCount: d.industries.size }))
            .sort((a, b) => b.count - a.count);
    }, [list]);

    const techGaps = useMemo(() => {
        const map: Record<string, number> = {};
        list.forEach((b) => { (b.technology_gaps || []).forEach((g: string) => { map[g] = (map[g] || 0) + 1; }); });
        return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
    }, [list]);

    const recommendedServices = useMemo(() => {
        const map: Record<string, number> = {};
        list.forEach((b) => { (b.recommended_services || []).forEach((s: string) => { map[s] = (map[s] || 0) + 1; }); });
        return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
    }, [list]);

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Industry Insights</h1>
                <p className="mt-1 text-sm text-gray-500">Deep analysis of industries and markets for strategic targeting.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Industries" value={industryData.length} icon={IconBuildingFactory2} color="text-blue-600" />
                <StatCard label="Countries" value={countryData.length} icon={IconWorld} color="text-green-600" />
                <StatCard label="Avg Score" value={stats?.avg_opportunity_score ?? 0} icon={IconTrendingUp} color="text-orange-600" />
                <StatCard label="Businesses" value={list.length} icon={IconChartBar} color="text-purple-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Industry Performance</h3>
                    <div className="space-y-3">
                        {industryData.map((d) => (
                            <div key={d.industry} className="rounded-lg border border-gray-50 p-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-gray-800">{d.industry}</span>
                                    <span className="text-xs font-bold text-gray-600">{d.count} businesses</span>
                                </div>
                                <div className="mt-2 flex gap-4 text-xs text-gray-400">
                                    <span>Avg Score: <span className="font-bold text-gray-700">{d.avgScore}</span></span>
                                    <span>Qualified: <span className="font-bold text-green-600">{d.qualified}</span></span>
                                    <span>Countries: <span className="font-bold text-blue-600">{d.countryCount}</span></span>
                                    <span>Signals: <span className="font-bold text-orange-600">{d.signals}</span></span>
                                </div>
                            </div>
                        ))}
                        {industryData.length === 0 && <p className="text-sm text-gray-400">No data yet</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Country Intelligence</h3>
                    <div className="space-y-3">
                        {countryData.map((d) => (
                            <div key={d.country} className="rounded-lg border border-gray-50 p-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-gray-800">{d.country}</span>
                                    <span className="text-xs font-bold text-gray-600">{d.count} businesses</span>
                                </div>
                                <div className="mt-2 flex gap-4 text-xs text-gray-400">
                                    <span>Avg Score: <span className="font-bold text-gray-700">{d.avgScore}</span></span>
                                    <span>Industries: <span className="font-bold text-blue-600">{d.industryCount}</span></span>
                                </div>
                            </div>
                        ))}
                        {countryData.length === 0 && <p className="text-sm text-gray-400">No data yet</p>}
                    </div>
                </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Top Technology Gaps</h3>
                    <div className="flex flex-wrap gap-2">
                        {techGaps.map(([gap, count]) => (
                            <span key={gap} className="rounded-full border border-red-200 px-3 py-1 text-xs text-red-600">
                                {gap.replace(/_/g, ' ')} <span className="ml-1 font-bold">{count}</span>
                            </span>
                        ))}
                        {techGaps.length === 0 && <p className="text-sm text-gray-400">No gaps identified</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Service Opportunities</h3>
                    <div className="flex flex-wrap gap-2">
                        {recommendedServices.map(([svc, count]) => (
                            <span key={svc} className="rounded-full border border-green-200 px-3 py-1 text-xs text-green-600">
                                {svc} <span className="ml-1 font-bold">{count}</span>
                            </span>
                        ))}
                        {recommendedServices.length === 0 && <p className="text-sm text-gray-400">No services recommended</p>}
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
