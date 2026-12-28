import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import { fetchAgents, fetchAgentStats, fetchAgentTasks } from '@/redux/slices/agentsSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import BreadCrumb from '@/components/BreadCrumb';
import Modal from '@/components/Modal';
import {
    IconListCheck, IconClock, IconCircleCheck, IconAlertTriangle,
    IconEye, IconRobot,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    pending: 'text-gray-500',
    in_progress: 'text-blue-600',
    completed: 'text-green-600',
    failed: 'text-red-600',
    cancelled: 'text-gray-400',
};

export default function TaskManagementPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { stats, tasks, loading } = useSelector((state: RootState) => state.agents);
    const [viewOpen, setViewOpen] = useState(false);
    const [selected, setSelected] = useState<any>(null);

    useEffect(() => {
        dispatch(fetchAgentTasks());
        dispatch(fetchAgentStats());
    }, [dispatch]);

    const taskList = useMemo(() => (Array.isArray(tasks) ? tasks : []), [tasks]);

    const pending = taskList.filter((t) => t.status === 'pending').length;
    const inProgress = taskList.filter((t) => t.status === 'in_progress').length;
    const completed = taskList.filter((t) => t.status === 'completed').length;
    const failed = taskList.filter((t) => t.status === 'failed').length;

    const columns: Column[] = [
        {
            accessor: 'title', title: 'Task',
            render: (row: any) => (
                <div>
                    <p className="text-sm font-medium text-gray-800">{row.title}</p>
                    <p className="text-xs text-gray-400">{row.task_type}</p>
                </div>
            ),
        },
        {
            accessor: 'agent_name', title: 'Agent',
            render: (row: any) => (
                <div className="flex items-center gap-2">
                    <IconRobot size={14} className="text-gray-400" />
                    <span className="text-xs text-gray-600">{row.agent_name || '—'}</span>
                </div>
            ),
        },
        {
            accessor: 'status', title: 'Status',
            render: (row: any) => (
                <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[row.status] || 'text-gray-500'}`}>
                    {row.status.replace(/_/g, ' ')}
                </span>
            ),
        },
        {
            accessor: 'priority', title: 'Priority',
            render: (row: any) => {
                const colors: Record<string, string> = { urgent: 'text-red-600', high: 'text-orange-600', medium: 'text-yellow-600', low: 'text-gray-500' };
                return <span className={`text-xs font-semibold uppercase ${colors[row.priority] || 'text-gray-500'}`}>{row.priority}</span>;
            },
        },
        {
            accessor: 'duration_seconds', title: 'Duration',
            render: (row: any) => <span className="text-xs text-gray-600">{row.duration_seconds ? `${row.duration_seconds.toFixed(1)}s` : '—'}</span>,
        },
        {
            accessor: 'created_at', title: 'Created',
            render: (row: any) => <span className="text-xs text-gray-500">{row.created_at ? new Date(row.created_at).toLocaleDateString() : '—'}</span>,
        },
    ];

    const actions = (row: any) => (
        <button onClick={() => { setSelected(row); setViewOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
            <IconEye size={16} /> View
        </button>
    );

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Task Management</h1>
                <p className="mt-1 text-sm text-gray-500">Monitor and manage all AI agent task executions.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Pending" value={pending} icon={IconClock} color="text-yellow-600" />
                <StatCard label="In Progress" value={inProgress} icon={IconListCheck} color="text-blue-600" />
                <StatCard label="Completed" value={completed} icon={IconCircleCheck} color="text-green-600" />
                <StatCard label="Failed" value={failed} icon={IconAlertTriangle} color="text-red-600" alert={failed > 0} />
            </div>

            <DataGrid
                columns={columns}
                data={taskList}
                title="Agent Tasks"
                loading={loading}
                onRefresh={() => dispatch(fetchAgentTasks())}
                actions={actions}
                idAccessor="id"
            />

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Task Details" maxWidth="40rem">
                {selected && (
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">{selected.title}</h3>
                            <p className="mt-1 text-sm text-gray-500">{selected.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Detail label="Agent" value={selected.agent_name || '—'} />
                            <Detail label="Type" value={selected.task_type} />
                            <Detail label="Status" value={selected.status} />
                            <Detail label="Priority" value={selected.priority} />
                            <Detail label="Duration" value={selected.duration_seconds ? `${selected.duration_seconds.toFixed(1)}s` : '—'} />
                            <Detail label="Created" value={selected.created_at ? new Date(selected.created_at).toLocaleString() : '—'} />
                        </div>
                        {selected.error_message && (
                            <div>
                                <p className="text-xs font-semibold uppercase text-red-400">Error</p>
                                <p className="mt-1 rounded bg-red-50 p-2 text-sm text-red-700">{selected.error_message}</p>
                            </div>
                        )}
                        {selected.output_data && (
                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400">Output</p>
                                <pre className="mt-1 max-h-40 overflow-auto rounded bg-gray-50 p-2 text-xs text-gray-700">
                                    {JSON.stringify(selected.output_data, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs text-gray-400">{label}</p>
            <p className="text-sm font-medium capitalize text-gray-800">{value}</p>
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
