import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgentLogs } from '@/redux/slices/agentsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import { IconBellRinging, IconAlertTriangle, IconCircleCheck, IconRobot } from '@tabler/icons-react';

export default function IncidentManagementPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { logs } = useSelector((state: RootState) => state.agents);

    useEffect(() => { dispatch(fetchAgentLogs()); }, [dispatch]);

    const logList = useMemo(() => (Array.isArray(logs) ? logs : []), [logs]);
    const incidents = logList.filter((l) => l.level === 'error' || l.level === 'warning');

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Incident Management</h1>
                <p className="mt-1 text-sm text-gray-500">Track and manage system incidents and agent errors.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Incidents" value={incidents.length} icon={IconBellRinging} color="text-red-600" />
                <StatCard label="Errors" value={incidents.filter((i) => i.level === 'error').length} icon={IconAlertTriangle} color="text-red-500" />
                <StatCard label="Warnings" value={incidents.filter((i) => i.level === 'warning').length} icon={IconAlertTriangle} color="text-yellow-600" />
                <StatCard label="Resolved" value={0} icon={IconCircleCheck} color="text-green-600" />
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Recent Incidents</h3>
                <div className="space-y-2">
                    {incidents.slice(0, 20).map((log) => (
                        <div key={log.id} className="flex items-start gap-3 rounded-lg border border-gray-50 p-3">
                            <span className={`mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                log.level === 'error' ? 'bg-red-50 text-red-600' : 'bg-yellow-50 text-yellow-600'
                            }`}>{log.level}</span>
                            <div className="flex-1">
                                <p className="text-sm text-gray-800">{log.message}</p>
                                <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-400">
                                    <IconRobot size={12} />
                                    <span>{log.agent_name || 'System'}</span>
                                    <span>&middot;</span>
                                    <span>{log.created_at ? new Date(log.created_at).toLocaleString() : ''}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {incidents.length === 0 && (
                        <div className="flex items-center gap-2 py-6 justify-center text-sm text-green-600">
                            <IconCircleCheck size={16} /> No incidents — all systems operational
                        </div>
                    )}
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
