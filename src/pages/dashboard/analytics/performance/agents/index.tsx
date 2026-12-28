import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgents, fetchAgentStats } from '@/redux/slices/agentsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import { IconRobot, IconChartDots3, IconCircleCheck, IconAlertTriangle } from '@tabler/icons-react';

export default function AgentPerformancePage() {
    const dispatch = useDispatch<AppDispatch>();
    const { agents, stats } = useSelector((state: RootState) => state.agents);

    useEffect(() => {
        dispatch(fetchAgents());
        dispatch(fetchAgentStats());
    }, [dispatch]);

    const agentList = useMemo(() => (Array.isArray(agents) ? agents : []), [agents]);
    const sorted = useMemo(() => [...agentList].sort((a, b) => (b.successful_tasks || 0) - (a.successful_tasks || 0)), [agentList]);

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Agent Performance</h1>
                <p className="mt-1 text-sm text-gray-500">Detailed performance metrics for all AI agents.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Agents" value={agentList.length} icon={IconRobot} color="text-blue-600" />
                <StatCard label="Total Tasks" value={stats?.total_tasks ?? 0} icon={IconChartDots3} color="text-green-600" />
                <StatCard label="Success Rate" value={`${stats?.overall_success_rate ?? 0}%`} icon={IconCircleCheck} color="text-orange-600" />
                <StatCard label="Failed Tasks" value={stats?.failed_tasks ?? 0} icon={IconAlertTriangle} color="text-red-600" />
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Agent Leaderboard</h3>
                <div className="space-y-3">
                    {sorted.map((a, idx) => {
                        const rate = a.total_tasks > 0 ? Math.round((a.successful_tasks / a.total_tasks) * 100) : 0;
                        return (
                            <div key={a.id} className="rounded-lg border border-gray-50 p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-500">
                                            #{idx + 1}
                                        </span>
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">{a.name}</p>
                                            <p className="text-xs text-gray-400">{a.agent_type_name || a.description}</p>
                                        </div>
                                    </div>
                                    <span className="text-lg font-bold text-green-600">{rate}%</span>
                                </div>
                                <div className="mt-3 grid grid-cols-4 gap-4 text-xs">
                                    <div><span className="text-gray-400">Tasks</span><p className="font-bold text-gray-700">{a.total_tasks}</p></div>
                                    <div><span className="text-gray-400">Success</span><p className="font-bold text-green-600">{a.successful_tasks}</p></div>
                                    <div><span className="text-gray-400">Failed</span><p className="font-bold text-red-500">{a.failed_tasks}</p></div>
                                    <div><span className="text-gray-400">Avg Time</span><p className="font-bold text-gray-700">{a.avg_response_time ? `${a.avg_response_time.toFixed(1)}s` : '—'}</p></div>
                                </div>
                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                    <div className="h-full rounded-full bg-green-500" style={{ width: `${rate}%` }} />
                                </div>
                            </div>
                        );
                    })}
                    {sorted.length === 0 && <p className="text-sm text-gray-400">No agents yet</p>}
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
