import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchDiscoveries } from '@/redux/slices/discoverySlice';
import BreadCrumb from '@/components/BreadCrumb';
import { IconAlertTriangle, IconWorld, IconDeviceDesktopAnalytics, IconBuildingFactory2 } from '@tabler/icons-react';

export default function DigitalPresenceGapsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { businesses } = useSelector((state: RootState) => state.discovery);

    useEffect(() => { dispatch(fetchDiscoveries()); }, [dispatch]);

    const list = useMemo(() => (Array.isArray(businesses) ? businesses : []), [businesses]);
    const noWebsite = list.filter((b) => !b.has_website);
    const poorQuality = list.filter((b) => b.website_quality === 'poor');
    const socialOnly = list.filter((b) => b.social_media_only);
    const gaps = [...noWebsite, ...poorQuality, ...socialOnly.filter((b) => b.has_website && b.website_quality !== 'poor')];
    const unique = Array.from(new Map(gaps.map((b) => [b.id, b])).values());

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Digital Presence Gaps</h1>
                <p className="mt-1 text-sm text-gray-500">Businesses with weak or missing digital presence — prime opportunities.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Gaps" value={unique.length} icon={IconAlertTriangle} color="text-red-600" />
                <StatCard label="No Website" value={noWebsite.length} icon={IconWorld} color="text-orange-600" />
                <StatCard label="Poor Quality" value={poorQuality.length} icon={IconDeviceDesktopAnalytics} color="text-yellow-600" />
                <StatCard label="Social Only" value={socialOnly.length} icon={IconBuildingFactory2} color="text-purple-600" />
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Businesses with Digital Gaps</h3>
                <div className="space-y-2">
                    {unique.sort((a, b) => b.opportunity_score - a.opportunity_score).map((b) => (
                        <div key={b.id} className="flex items-center justify-between rounded-lg border border-gray-50 p-3">
                            <div className="flex items-center gap-3">
                                <IconBuildingFactory2 size={16} className="text-gray-400" />
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{b.name}</p>
                                    <p className="text-xs text-gray-400">{b.industry} &middot; {b.country}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {!b.has_website && <span className="rounded border border-red-200 px-2 py-0.5 text-[10px] font-bold text-red-500">NO SITE</span>}
                                {b.website_quality === 'poor' && <span className="rounded border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-orange-500">POOR</span>}
                                {b.social_media_only && <span className="rounded border border-purple-200 px-2 py-0.5 text-[10px] font-bold text-purple-500">SOCIAL ONLY</span>}
                                <span className="ml-2 text-xs font-bold text-gray-500">Score: {b.opportunity_score}</span>
                            </div>
                        </div>
                    ))}
                    {unique.length === 0 && <p className="text-sm text-gray-400">No digital gaps identified</p>}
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
