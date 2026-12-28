import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchDiscoveries, fetchDiscoveryStats } from '@/redux/slices/discoverySlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconCellSignal4, IconAlertTriangle, IconTrendingUp,
    IconBuildingFactory2, IconChevronRight,
} from '@tabler/icons-react';

const SIGNAL_TYPES = [
    'hiring', 'funding', 'expansion', 'rfp', 'digital_transformation',
    'new_product', 'technology_partner', 'tender', 'operational_challenge',
];

const CONFIDENCE_COLORS: Record<string, string> = {
    high: 'text-green-600 bg-green-50 border-green-200',
    medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    low: 'text-gray-500 bg-gray-50 border-gray-200',
};

export default function BuyingSignalsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { businesses, stats, loading } = useSelector((state: RootState) => state.discovery);

    useEffect(() => {
        dispatch(fetchDiscoveries());
        dispatch(fetchDiscoveryStats());
    }, [dispatch]);

    const list = useMemo(() => (Array.isArray(businesses) ? businesses : []), [businesses]);

    const allSignals = useMemo(() => {
        const signals: any[] = [];
        list.forEach((b) => {
            (b.buying_signals || []).forEach((s: any) => {
                signals.push({ ...s, business_name: b.name, business_industry: b.industry, business_country: b.country });
            });
        });
        return signals.sort((a, b) => {
            const conf = { high: 3, medium: 2, low: 1 };
            return (conf[b.confidence as keyof typeof conf] || 0) - (conf[a.confidence as keyof typeof conf] || 0);
        });
    }, [list]);

    const signalsByType = useMemo(() => {
        const map: Record<string, number> = {};
        allSignals.forEach((s) => { map[s.signal_type] = (map[s.signal_type] || 0) + 1; });
        return Object.entries(map).sort((a, b) => b[1] - a[1]);
    }, [allSignals]);

    const highConfidence = allSignals.filter((s) => s.confidence === 'high').length;
    const totalSignals = stats?.total_signals ?? allSignals.length;

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Buying Signals</h1>
                <p className="mt-1 text-sm text-gray-500">Track real-time buying intent signals across discovered businesses.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Signals" value={totalSignals} icon={IconCellSignal4} color="text-blue-600" />
                <StatCard label="High Confidence" value={highConfidence} icon={IconTrendingUp} color="text-green-600" />
                <StatCard label="Signal Types" value={signalsByType.length} icon={IconAlertTriangle} color="text-orange-600" />
                <StatCard label="Businesses" value={list.filter((b) => (b.buying_signals?.length || 0) > 0).length} icon={IconBuildingFactory2} color="text-purple-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-1">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">By Type</h3>
                    <div className="space-y-2">
                        {signalsByType.map(([type, count]) => (
                            <div key={type} className="flex items-center justify-between rounded-lg border border-gray-50 px-3 py-2">
                                <span className="text-sm text-gray-700">{type.replace(/_/g, ' ')}</span>
                                <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-bold text-orange-600">{count}</span>
                            </div>
                        ))}
                        {signalsByType.length === 0 && <p className="text-sm text-gray-400">No signals yet</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Recent Signals</h3>
                    <div className="space-y-2">
                        {allSignals.slice(0, 12).map((sig, idx) => (
                            <div key={sig.id || idx} className="flex items-start gap-3 rounded-lg border border-gray-50 p-3 hover:bg-gray-50">
                                <div className={`mt-0.5 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${CONFIDENCE_COLORS[sig.confidence] || CONFIDENCE_COLORS.low}`}>
                                    {sig.confidence}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-800">{sig.description}</p>
                                    <div className="mt-1 flex items-center gap-2 text-xs text-gray-400">
                                        <span>{sig.business_name}</span>
                                        <span>&middot;</span>
                                        <span>{sig.signal_type.replace(/_/g, ' ')}</span>
                                        <span>&middot;</span>
                                        <span>{sig.business_country}</span>
                                    </div>
                                </div>
                                <IconChevronRight size={14} className="mt-1 text-gray-300" />
                            </div>
                        ))}
                        {allSignals.length === 0 && <p className="text-sm text-gray-400">No buying signals detected yet</p>}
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
