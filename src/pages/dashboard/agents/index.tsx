import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchAgents, fetchAgentStats, fetchAgentById, createAgent, updateAgent, deleteAgent,
    toggleAgentStatus, disableAgent, fetchAgentTasks, fetchAgentLogs,
    AgentInstance, AgentTask,
} from '@/redux/slices/agentsSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconRobot, IconPlayerPlay, IconPlayerPause, IconBan,
    IconCheck, IconAlertTriangle, IconClock, IconActivity,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    running: 'text-green-600',
    idle: 'text-blue-600',
    paused: 'text-yellow-600',
    error: 'text-red-600',
    disabled: 'text-gray-400',
};

const STATUS_OPTIONS = [
    { value: 'idle', label: 'Idle' },
    { value: 'running', label: 'Running' },
    { value: 'paused', label: 'Paused' },
    { value: 'error', label: 'Error' },
    { value: 'disabled', label: 'Disabled' },
];

const TASK_STATUS_COLORS: Record<string, string> = {
    completed: 'text-green-600',
    in_progress: 'text-blue-600',
    pending: 'text-yellow-600',
    failed: 'text-red-600',
    cancelled: 'text-gray-400',
};

const LOG_LEVEL_COLORS: Record<string, string> = {
    info: 'text-blue-600',
    warning: 'text-yellow-600',
    error: 'text-red-600',
    debug: 'text-gray-400',
};

const emptyForm = {
    agent_type: '',
    name: '',
    status: 'idle',
    description: '',
    is_active: true,
};

export default function AgentsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { agents, agent, tasks, logs, stats, loading } = useSelector((state: RootState) => state.agents);

    const [formOpen, setFormOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedAgent, setSelectedAgent] = useState<AgentInstance | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [viewTab, setViewTab] = useState<'overview' | 'tasks' | 'logs'>('overview');
    const [agentTypes, setAgentTypes] = useState<{ value: string; label: string }[]>([]);

    useEffect(() => {
        dispatch(fetchAgents());
        dispatch(fetchAgentStats());
    }, [dispatch]);

    useEffect(() => {
        const types = agents.reduce((acc: { value: string; label: string }[], a) => {
            if (!acc.find((t) => t.value === a.agent_type)) {
                acc.push({ value: a.agent_type, label: a.agent_type_name });
            }
            return acc;
        }, []);
        setAgentTypes(types);
    }, [agents]);

    const agentList = useMemo(() => (Array.isArray(agents) ? agents : []), [agents]);

    const analytics = useMemo(() => ({
        total: stats?.total_agents ?? agentList.length,
        active: stats?.active ?? 0,
        tasks: stats?.total_tasks ?? 0,
        successRate: stats?.overall_success_rate ?? 0,
    }), [stats, agentList]);

    const resetForm = () => setForm(emptyForm);

    const openCreate = () => {
        resetForm();
        setEditMode(false);
        setFormOpen(true);
    };

    const openEdit = (a: AgentInstance) => {
        setForm({
            agent_type: a.agent_type,
            name: a.name,
            status: a.status,
            description: a.description || '',
            is_active: a.is_active,
        });
        setSelectedAgent(a);
        setEditMode(true);
        setFormOpen(true);
    };

    const openView = (a: AgentInstance) => {
        setSelectedAgent(a);
        setViewTab('overview');
        dispatch(fetchAgentById(a.id));
        dispatch(fetchAgentTasks({ agent: a.id }));
        dispatch(fetchAgentLogs({ agent: a.id }));
        setViewOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editMode && selectedAgent) {
                await dispatch(updateAgent({ id: selectedAgent.id, data: form })).unwrap();
                toast.success('Agent updated successfully');
            } else {
                await dispatch(createAgent(form)).unwrap();
                toast.success('Agent created successfully');
            }
            setFormOpen(false);
            resetForm();
            dispatch(fetchAgents());
            dispatch(fetchAgentStats());
        } catch (err: any) {
            const msg = typeof err === 'object' ? Object.values(err).flat().join(', ') : String(err);
            toast.error(msg || 'Operation failed');
        }
        setSubmitting(false);
    };

    const handleDelete = async () => {
        if (!selectedAgent) return;
        try {
            await dispatch(deleteAgent(selectedAgent.id)).unwrap();
            toast.success('Agent deleted');
            dispatch(fetchAgentStats());
        } catch {
            toast.error('Failed to delete agent');
        }
        setConfirmOpen(false);
        setSelectedAgent(null);
    };

    const handleToggle = async (a: AgentInstance) => {
        try {
            await dispatch(toggleAgentStatus(a.id)).unwrap();
            toast.success(`Agent status toggled`);
            dispatch(fetchAgentStats());
        } catch {
            toast.error('Failed to toggle agent');
        }
    };

    const handleDisable = async (a: AgentInstance) => {
        try {
            await dispatch(disableAgent(a.id)).unwrap();
            toast.success('Agent disabled');
            dispatch(fetchAgentStats());
        } catch {
            toast.error('Failed to disable agent');
        }
    };

    const columns: Column[] = [
        {
            accessor: 'name', title: 'Agent',
            render: (row: AgentInstance) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200">
                        <IconRobot size={14} className="text-gray-400" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800">{row.name}</p>
                        <p className="text-xs text-gray-400">{row.agent_type_name}</p>
                    </div>
                </div>
            ),
        },
        {
            accessor: 'status', title: 'Status',
            render: (row: AgentInstance) => (
                <div className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${row.status === 'running' ? 'bg-green-500 animate-pulse' : row.status === 'error' ? 'bg-red-500' : row.status === 'paused' ? 'bg-yellow-500' : 'bg-gray-300'}`} />
                    <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[row.status] || 'text-gray-500'}`}>
                        {row.status}
                    </span>
                </div>
            ),
        },
        {
            accessor: 'total_tasks', title: 'Tasks',
            render: (row: AgentInstance) => (
                <div>
                    <p className="text-sm font-medium text-gray-700">{row.total_tasks.toLocaleString()}</p>
                    <p className="text-xs text-gray-400">{row.successful_tasks} OK / {row.failed_tasks} failed</p>
                </div>
            ),
        },
        {
            accessor: 'success_rate', title: 'Success Rate',
            render: (row: AgentInstance) => (
                <div className="flex items-center gap-2">
                    <div className="h-1.5 w-12 overflow-hidden rounded-full bg-gray-100">
                        <div
                            className="h-full rounded-full transition-all"
                            style={{
                                width: `${Math.min(row.success_rate, 100)}%`,
                                backgroundColor: row.success_rate >= 90 ? '#16a34a' : row.success_rate >= 70 ? '#f59e0b' : '#ef4444',
                            }}
                        />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{row.success_rate}%</span>
                </div>
            ),
        },
        {
            accessor: 'avg_response_time', title: 'Avg Response',
            render: (row: AgentInstance) => (
                <span className="text-sm text-gray-600">{row.avg_response_time}s</span>
            ),
        },
        {
            accessor: 'last_run_at', title: 'Last Run',
            render: (row: AgentInstance) => (
                <span className="text-xs text-gray-500">
                    {row.last_run_at ? new Date(row.last_run_at).toLocaleString() : '—'}
                </span>
            ),
        },
    ];

    const actions = (row: AgentInstance) => (
        <>
            <button onClick={() => openView(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => openEdit(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEdit size={16} /> Edit
            </button>
            <button onClick={() => handleToggle(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-gray-50">
                {row.status === 'running' ? <><IconPlayerPause size={16} /> Pause</> : <><IconPlayerPlay size={16} /> Start</>}
            </button>
            {row.status !== 'disabled' && (
                <button onClick={() => handleDisable(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-orange-600 hover:bg-gray-50">
                    <IconBan size={16} /> Disable
                </button>
            )}
            <button onClick={() => { setSelectedAgent(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

