import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgents, fetchAgentStats } from '@/redux/slices/agentsSlice';
import { fetchLeadStats } from '@/redux/slices/leadsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconChartDots3, IconRobot, IconTarget, IconTrendingUp,
} from '@tabler/icons-react';

export default function PerformancePage() {
    const dispatch = useDispatch<AppDispatch>();
    const agentStats = useSelector((state: RootState) => state.agents.stats);
    const agents = useSelector((state: RootState) => state.agents.agents);
    const leadStats = useSelector((state: RootState) => state.leads.stats);

    useEffect(() => {
        dispatch(fetchAgents());
        dispatch(fetchAgentStats());
        dispatch(fetchLeadStats());
    }, [dispatch]);

    const agentList = useMemo(() => (Array.isArray(agents) ? agents : []), [agents]);

    const topAgents = useMemo(() =>
        [...agentList].sort((a, b) => (b.successful_tasks || 0) - (a.successful_tasks || 0)).slice(0, 6),
    [agentList]);

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Performance</h1>
                <p className="mt-1 text-sm text-gray-500">Agent and lead conversion performance metrics.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Agent Success Rate" value={`${agentStats?.overall_success_rate ?? 0}%`} icon={IconRobot} color="text-blue-600" />
                <StatCard label="Total Tasks" value={agentStats?.total_tasks ?? 0} icon={IconChartDots3} color="text-green-600" />
                <StatCard label="Leads Converted" value={leadStats?.converted ?? 0} icon={IconTarget} color="text-orange-600" />
                <StatCard label="Active Agents" value={agentStats?.active ?? 0} icon={IconTrendingUp} color="text-purple-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Top Performing Agents</h3>
                    <div className="space-y-3">
                        {topAgents.map((a) => {
                            const rate = a.total_tasks > 0 ? Math.round((a.successful_tasks / a.total_tasks) * 100) : 0;
                            return (
                                <div key={a.id} className="rounded-lg border border-gray-50 p-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-800">{a.name}</span>
                                        <span className="text-xs font-bold text-green-600">{rate}% success</span>
                                    </div>
                                    <div className="mt-2 flex gap-4 text-xs text-gray-400">
                                        <span>Tasks: <span className="font-bold text-gray-700">{a.total_tasks}</span></span>
                                        <span>Success: <span className="font-bold text-green-600">{a.successful_tasks}</span></span>
                                        <span>Failed: <span className="font-bold text-red-500">{a.failed_tasks}</span></span>
                                        <span>Avg Time: <span className="font-bold text-gray-700">{a.avg_response_time ? `${a.avg_response_time.toFixed(1)}s` : '—'}</span></span>
                                    </div>
                                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                        <div className="h-full rounded-full bg-green-500" style={{ width: `${rate}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                        {topAgents.length === 0 && <p className="text-sm text-gray-400">No agents yet</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Lead Performance</h3>
                    <div className="space-y-3">
                        <MetricRow label="Total Leads" value={leadStats?.total ?? 0} />
                        <MetricRow label="New" value={leadStats?.new ?? 0} color="text-blue-600" />
                        <MetricRow label="This Month" value={leadStats?.this_month ?? 0} color="text-yellow-600" />
                        <MetricRow label="Qualified" value={leadStats?.qualified ?? 0} color="text-purple-600" />
                        <MetricRow label="Converted" value={leadStats?.converted ?? 0} color="text-green-600" />
                        <MetricRow label="Lost" value={leadStats?.lost ?? 0} color="text-red-600" />
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetricRow({ label, value, color = 'text-gray-700' }: { label: string; value: number; color?: string }) {
    return (
        <div className="flex items-center justify-between rounded-lg border border-gray-50 px-3 py-2">
            <span className="text-sm text-gray-600">{label}</span>
            <span className={`text-sm font-bold ${color}`}>{value}</span>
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
