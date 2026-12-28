import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchDiscoveries } from '@/redux/slices/discoverySlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconDeviceDesktopAnalytics, IconShieldCheck, IconDeviceMobile,
    IconLink, IconBuildingFactory2, IconAlertTriangle,
} from '@tabler/icons-react';

export default function WebsiteAnalysisPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { businesses } = useSelector((state: RootState) => state.discovery);

    useEffect(() => { dispatch(fetchDiscoveries()); }, [dispatch]);

    const list = useMemo(() => (Array.isArray(businesses) ? businesses : []), [businesses]);

    const analysed = useMemo(() => list.filter((b) => b.website_analysis), [list]);

    const avgPerf = useMemo(() => {
        if (analysed.length === 0) return 0;
        return Math.round(analysed.reduce((sum, b) => sum + (b.website_analysis?.performance_score || 0), 0) / analysed.length);
    }, [analysed]);

    const responsive = analysed.filter((b) => b.website_analysis?.is_responsive).length;
    const ssl = analysed.filter((b) => b.website_analysis?.has_ssl).length;
    const brokenLinks = analysed.filter((b) => b.website_analysis?.has_broken_links).length;

    const allMissing = useMemo(() => {
        const map: Record<string, number> = {};
        analysed.forEach((b) => {
            (b.website_analysis?.missing_features || []).forEach((f: string) => { map[f] = (map[f] || 0) + 1; });
        });
        return Object.entries(map).sort((a, b) => b[1] - a[1]);
    }, [analysed]);

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Website Analysis</h1>
                <p className="mt-1 text-sm text-gray-500">Technical analysis of discovered businesses' web presence.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Sites Analysed" value={analysed.length} icon={IconDeviceDesktopAnalytics} color="text-blue-600" />
                <StatCard label="Avg Performance" value={avgPerf} icon={IconDeviceMobile} color="text-green-600" />
                <StatCard label="SSL Enabled" value={ssl} icon={IconShieldCheck} color="text-orange-600" />
                <StatCard label="Broken Links" value={brokenLinks} icon={IconLink} color="text-red-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Site Health Overview</h3>
                    <div className="space-y-3">
                        {analysed.map((b) => {
                            const wa = b.website_analysis!;
                            return (
                                <div key={b.id} className="rounded-lg border border-gray-50 p-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <IconBuildingFactory2 size={14} className="text-gray-400" />
                                            <span className="text-sm font-medium text-gray-800">{b.name}</span>
                                        </div>
                                        <span className="text-xs font-bold" style={{ color: wa.performance_score >= 70 ? '#16a34a' : wa.performance_score >= 40 ? '#f59e0b' : '#ef4444' }}>
                                            {wa.performance_score}/100
                                        </span>
                                    </div>
                                    <div className="mt-2 flex gap-3 text-[10px] font-semibold uppercase">
                                        <span className={wa.is_responsive ? 'text-green-500' : 'text-red-400'}>
                                            {wa.is_responsive ? 'Responsive' : 'Not Responsive'}
                                        </span>
                                        <span className={wa.has_ssl ? 'text-green-500' : 'text-red-400'}>
                                            {wa.has_ssl ? 'SSL' : 'No SSL'}
                                        </span>
                                        <span className={`capitalize ${wa.design_quality === 'good' ? 'text-green-500' : wa.design_quality === 'average' ? 'text-yellow-500' : 'text-red-400'}`}>
                                            Design: {wa.design_quality}
                                        </span>
                                        {wa.has_broken_links && <span className="text-red-400">Broken Links</span>}
                                    </div>
                                </div>
                            );
                        })}
                        {analysed.length === 0 && <p className="text-sm text-gray-400">No analyses yet</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Missing Features Across Sites</h3>
                    <div className="space-y-2">
                        {allMissing.map(([feature, count]) => (
                            <div key={feature} className="flex items-center justify-between rounded-lg border border-gray-50 px-3 py-2">
                                <div className="flex items-center gap-2">
                                    <IconAlertTriangle size={14} className="text-orange-400" />
                                    <span className="text-sm text-gray-700">{feature}</span>
                                </div>
                                <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-bold text-orange-600">{count} sites</span>
                            </div>
                        ))}
                        {allMissing.length === 0 && <p className="text-sm text-gray-400">No missing features identified</p>}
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
