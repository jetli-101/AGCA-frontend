import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgentLogs } from '@/redux/slices/agentsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconBell, IconBellRinging, IconCircleCheck, IconAlertTriangle,
    IconInfoCircle, IconRobot,
} from '@tabler/icons-react';

const ICON_MAP: Record<string, any> = {
    info: IconInfoCircle,
    warning: IconAlertTriangle,
    error: IconBellRinging,
    debug: IconInfoCircle,
};

const COLOR_MAP: Record<string, string> = {
    info: 'text-blue-500',
    warning: 'text-yellow-500',
    error: 'text-red-500',
    debug: 'text-gray-400',
};

export default function NotificationsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { logs } = useSelector((state: RootState) => state.agents);

    useEffect(() => { dispatch(fetchAgentLogs()); }, [dispatch]);

    const logList = useMemo(() => (Array.isArray(logs) ? logs : []), [logs]);

    const errors = logList.filter((l) => l.level === 'error').length;
    const warnings = logList.filter((l) => l.level === 'warning').length;

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
                <p className="mt-1 text-sm text-gray-500">System notifications, alerts, and agent activity feed.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total" value={logList.length} icon={IconBell} color="text-blue-600" />
                <StatCard label="Errors" value={errors} icon={IconBellRinging} color="text-red-600" alert={errors > 0} />
                <StatCard label="Warnings" value={warnings} icon={IconAlertTriangle} color="text-yellow-600" />
                <StatCard label="Info" value={logList.filter((l) => l.level === 'info').length} icon={IconCircleCheck} color="text-green-600" />
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="space-y-2">
                    {logList.slice(0, 30).map((log) => {
                        const LIcon = ICON_MAP[log.level] || IconInfoCircle;
                        return (
                            <div key={log.id} className="flex items-start gap-3 rounded-lg border border-gray-50 p-3 hover:bg-gray-50">
                                <LIcon size={16} className={`mt-0.5 ${COLOR_MAP[log.level] || 'text-gray-400'}`} />
                                <div className="flex-1">
                                    <p className="text-sm text-gray-800">{log.message}</p>
                                    <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-400">
                                        <IconRobot size={12} />
                                        <span>{log.agent_name || 'System'}</span>
                                        <span>&middot;</span>
                                        <span>{log.created_at ? new Date(log.created_at).toLocaleString() : ''}</span>
                                    </div>
                                </div>
                                <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                    log.level === 'error' ? 'bg-red-50 text-red-600' :
                                    log.level === 'warning' ? 'bg-yellow-50 text-yellow-600' :
                                    log.level === 'info' ? 'bg-blue-50 text-blue-600' :
                                    'bg-gray-50 text-gray-400'
                                }`}>{log.level}</span>
                            </div>
                        );
                    })}
                    {logList.length === 0 && (
                        <div className="py-8 text-center">
                            <IconBell size={32} className="mx-auto text-gray-200" />
                            <p className="mt-2 text-sm text-gray-400">No notifications yet</p>
                        </div>
                    )}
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
