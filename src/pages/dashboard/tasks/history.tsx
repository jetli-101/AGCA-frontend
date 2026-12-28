import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgentTasks } from '@/redux/slices/agentsSlice';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconHistory, IconCircleCheck, IconAlertTriangle, IconRobot,
} from '@tabler/icons-react';

export default function ExecutionHistoryPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { tasks, loading } = useSelector((state: RootState) => state.agents);

    useEffect(() => { dispatch(fetchAgentTasks()); }, [dispatch]);

    const taskList = useMemo(() => (Array.isArray(tasks) ? tasks : []), [tasks]);
    const completed = taskList.filter((t) => t.status === 'completed' || t.status === 'failed');

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Execution History</h1>
                <p className="mt-1 text-sm text-gray-500">Complete history of all AI agent task executions.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Executed" value={completed.length} icon={IconHistory} color="text-blue-600" />
                <StatCard label="Successful" value={completed.filter((t) => t.status === 'completed').length} icon={IconCircleCheck} color="text-green-600" />
                <StatCard label="Failed" value={completed.filter((t) => t.status === 'failed').length} icon={IconAlertTriangle} color="text-red-600" />
                <StatCard label="Agents Used" value={new Set(completed.map((t) => t.agent)).size} icon={IconRobot} color="text-purple-600" />
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold uppercase text-gray-400">Timeline</h3>
                <div className="space-y-3">
                    {completed.slice(0, 20).map((task) => (
                        <div key={task.id} className="flex items-start gap-3 border-l-2 border-gray-100 pl-4">
                            <div className={`mt-0.5 h-2.5 w-2.5 rounded-full ${task.status === 'completed' ? 'bg-green-500' : 'bg-red-500'}`} />
                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-gray-800">{task.title}</p>
                                    <span className="text-xs text-gray-400">
                                        {task.completed_at ? new Date(task.completed_at).toLocaleString() : new Date(task.created_at).toLocaleString()}
                                    </span>
                                </div>
                                <div className="mt-0.5 flex gap-3 text-xs text-gray-400">
                                    <span>{task.agent_name}</span>
                                    <span>{task.task_type}</span>
                                    {task.duration_seconds && <span>{task.duration_seconds.toFixed(1)}s</span>}
                                </div>
                                {task.error_message && <p className="mt-1 text-xs text-red-500">{task.error_message}</p>}
                            </div>
                        </div>
                    ))}
                    {completed.length === 0 && <p className="text-sm text-gray-400">No execution history yet</p>}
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
