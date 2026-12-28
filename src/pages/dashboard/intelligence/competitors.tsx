import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchDiscoveries } from '@/redux/slices/discoverySlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconSpy, IconChartBar, IconWorld, IconShieldCheck,
    IconBuildingFactory2,
} from '@tabler/icons-react';

export default function CompetitorIntelligencePage() {
    const dispatch = useDispatch<AppDispatch>();
    const { businesses } = useSelector((state: RootState) => state.discovery);

    useEffect(() => { dispatch(fetchDiscoveries()); }, [dispatch]);

    const list = useMemo(() => (Array.isArray(businesses) ? businesses : []), [businesses]);

    const withWebsite = list.filter((b) => b.has_website);
    const withEcommerce = list.filter((b) => b.has_ecommerce);
    const socialOnly = list.filter((b) => b.social_media_only);

    const websiteQuality = useMemo(() => {
        const map: Record<string, number> = {};
        list.forEach((b) => { if (b.website_quality) map[b.website_quality] = (map[b.website_quality] || 0) + 1; });
        return Object.entries(map).sort((a, b) => b[1] - a[1]);
    }, [list]);

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Competitor Intelligence</h1>
                <p className="mt-1 text-sm text-gray-500">Analyze the digital landscape and competitive positioning of discovered businesses.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Businesses" value={list.length} icon={IconBuildingFactory2} color="text-blue-600" />
                <StatCard label="Have Website" value={withWebsite.length} icon={IconWorld} color="text-green-600" />
                <StatCard label="E-commerce" value={withEcommerce.length} icon={IconChartBar} color="text-orange-600" />
                <StatCard label="Social Only" value={socialOnly.length} icon={IconSpy} color="text-red-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Website Quality Distribution</h3>
                    <div className="space-y-3">
                        {websiteQuality.map(([quality, count]) => {
                            const colors: Record<string, string> = { good: 'bg-green-500', average: 'bg-yellow-500', poor: 'bg-red-500', none: 'bg-gray-300' };
                            return (
                                <div key={quality} className="flex items-center justify-between">
                                    <span className="text-sm font-medium capitalize text-gray-700">{quality}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                                            <div className={`h-full rounded-full ${colors[quality] || 'bg-gray-400'}`} style={{ width: `${(count / list.length) * 100}%` }} />
                                        </div>
                                        <span className="w-8 text-right text-xs font-bold text-gray-600">{count}</span>
                                    </div>
                                </div>
                            );
                        })}
                        {websiteQuality.length === 0 && <p className="text-sm text-gray-400">No data yet</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Digital Gaps Overview</h3>
                    <div className="space-y-3">
                        <GapRow label="No Website" count={list.filter((b) => !b.has_website).length} total={list.length} color="bg-red-500" />
                        <GapRow label="No E-commerce" count={list.filter((b) => !b.has_ecommerce).length} total={list.length} color="bg-orange-500" />
                        <GapRow label="No Booking System" count={list.filter((b) => !b.has_booking).length} total={list.length} color="bg-yellow-500" />
                        <GapRow label="No Mobile App" count={list.filter((b) => !b.has_mobile_app).length} total={list.length} color="bg-blue-500" />
                        <GapRow label="Social Media Only" count={socialOnly.length} total={list.length} color="bg-purple-500" />
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Businesses Without Digital Presence</h3>
                <div className="space-y-2">
                    {list.filter((b) => !b.has_website || b.website_quality === 'poor').slice(0, 10).map((b) => (
                        <div key={b.id} className="flex items-center justify-between rounded-lg border border-gray-50 p-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200">
                                    <IconBuildingFactory2 size={14} className="text-gray-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{b.name}</p>
                                    <p className="text-xs text-gray-400">{b.industry} &middot; {b.country}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                {!b.has_website && <span className="rounded border border-red-200 px-2 py-0.5 text-[10px] font-bold text-red-500">NO SITE</span>}
                                {b.website_quality === 'poor' && <span className="rounded border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-orange-500">POOR</span>}
                                {b.social_media_only && <span className="rounded border border-purple-200 px-2 py-0.5 text-[10px] font-bold text-purple-500">SOCIAL ONLY</span>}
                            </div>
                        </div>
                    ))}
                    {list.length === 0 && <p className="text-sm text-gray-400">No data yet</p>}
                </div>
            </div>
        </div>
    );
}

function GapRow({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return (
        <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">{label}</span>
            <div className="flex items-center gap-2">
                <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="w-16 text-right text-xs text-gray-500">{count}/{total} ({pct}%)</span>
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
