import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgents, fetchAgentStats, fetchAgentLogs } from '@/redux/slices/agentsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconHeartRateMonitor, IconServer, IconAlertTriangle,
    IconCircleCheck, IconRobot, IconBellRinging,
} from '@tabler/icons-react';

const LEVEL_COLORS: Record<string, string> = {
    info: 'text-blue-600 bg-blue-50',
    warning: 'text-yellow-600 bg-yellow-50',
    error: 'text-red-600 bg-red-50',
    debug: 'text-gray-500 bg-gray-50',
};

export default function SystemHealthPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { agents, stats, logs } = useSelector((state: RootState) => state.agents);

    useEffect(() => {
        dispatch(fetchAgents());
        dispatch(fetchAgentStats());
        dispatch(fetchAgentLogs());
    }, [dispatch]);

    const agentList = useMemo(() => (Array.isArray(agents) ? agents : []), [agents]);
    const logList = useMemo(() => (Array.isArray(logs) ? logs : []), [logs]);

    const errorLogs = logList.filter((l) => l.level === 'error');
    const warningLogs = logList.filter((l) => l.level === 'warning');
    const erroredAgents = agentList.filter((a) => a.status === 'error');
    const healthyAgents = agentList.filter((a) => a.status === 'running' || a.status === 'idle');

    const healthPct = agentList.length > 0 ? Math.round((healthyAgents.length / agentList.length) * 100) : 100;

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">System Health</h1>
                <p className="mt-1 text-sm text-gray-500">Monitor system health, incidents, and agent operational status.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="System Health" value={`${healthPct}%`} icon={IconHeartRateMonitor} color="text-green-600" alert={healthPct < 80} />
                <StatCard label="Healthy Agents" value={healthyAgents.length} icon={IconCircleCheck} color="text-blue-600" />
                <StatCard label="Errors" value={errorLogs.length} icon={IconAlertTriangle} color="text-red-600" alert={errorLogs.length > 0} />
                <StatCard label="Warnings" value={warningLogs.length} icon={IconBellRinging} color="text-yellow-600" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Agent Status</h3>
                    <div className="space-y-2">
                        {agentList.map((a) => (
                            <div key={a.id} className="flex items-center gap-3 rounded-lg border border-gray-50 p-3">
                                <div className={`h-2.5 w-2.5 rounded-full ${
                                    a.status === 'running' ? 'bg-green-500' :
                                    a.status === 'idle' ? 'bg-blue-400' :
                                    a.status === 'error' ? 'bg-red-500' :
                                    a.status === 'paused' ? 'bg-yellow-500' : 'bg-gray-300'
                                }`} />
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-800">{a.name}</p>
                                </div>
                                <span className="text-xs capitalize text-gray-500">{a.status}</span>
                                {a.last_run_at && (
                                    <span className="text-xs text-gray-400">Last: {new Date(a.last_run_at).toLocaleString()}</span>
                                )}
                            </div>
                        ))}
                        {agentList.length === 0 && <p className="text-sm text-gray-400">No agents deployed</p>}
                    </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Recent Incidents</h3>
                    <div className="space-y-2">
                        {[...errorLogs, ...warningLogs].slice(0, 15).map((log) => (
                            <div key={log.id} className="flex items-start gap-3 rounded-lg border border-gray-50 p-3">
                                <span className={`mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${LEVEL_COLORS[log.level] || LEVEL_COLORS.debug}`}>
                                    {log.level}
                                </span>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-700">{log.message}</p>
                                    <div className="mt-0.5 flex gap-2 text-xs text-gray-400">
                                        <span>{log.agent_name}</span>
                                        <span>{log.created_at ? new Date(log.created_at).toLocaleString() : ''}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {errorLogs.length === 0 && warningLogs.length === 0 && (
                            <div className="flex items-center gap-2 py-4 text-sm text-green-600">
                                <IconCircleCheck size={16} /> All systems operational
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color = 'text-gray-400', alert }: { label: string; value: string | number; icon: any; color?: string; alert?: boolean }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2"><Icon size={18} className={alert ? 'text-red-500' : color} /></div>
            <p className={`text-xl font-bold ${alert ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}
