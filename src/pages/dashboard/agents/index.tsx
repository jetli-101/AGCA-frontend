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

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">AI Agents</h1>
                    <p className="mt-1 text-sm text-gray-500">Monitor and manage autonomous AI agents.</p>
                </div>
                <div className="flex gap-2">
                    <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                        Add Agent
                    </DefaultButton>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Agents" value={analytics.total} icon={IconRobot} color="text-blue-600" />
                <StatCard label="Running" value={analytics.active} icon={IconActivity} color="text-green-600" />
                <StatCard label="Total Tasks" value={analytics.tasks.toLocaleString()} icon={IconCheck} color="text-purple-600" />
                <StatCard label="Success Rate" value={`${analytics.successRate}%`} icon={IconAlertTriangle} color="text-orange-600" />
            </div>

            {/* Agent Table */}
            <div className="flex items-center gap-2 mb-2">
                <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                    Add Agent
                </DefaultButton>
            </div>

            <DataGrid
                columns={columns}
                data={agentList}
                title="All Agents"
                loading={loading}
                onRefresh={() => { dispatch(fetchAgents()); dispatch(fetchAgentStats()); }}
                actions={actions}
                idAccessor="id"
            />

            {/* Create/Edit Modal */}
            <Modal isOpen={formOpen} onClose={() => { setFormOpen(false); resetForm(); }} title={editMode ? 'Edit Agent' : 'Create Agent'} maxWidth="36rem">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <TextInput label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Agent name" required />
                    <SelectInput
                        label="Agent Type"
                        options={agentTypes}
                        value={agentTypes.find((o) => o.value === form.agent_type) || null}
                        onChange={(opt: any) => setForm({ ...form, agent_type: opt?.value || '' })}
                        placeholder="Select type..."
                    />
                    <SelectInput
                        label="Status"
                        options={STATUS_OPTIONS}
                        value={STATUS_OPTIONS.find((o) => o.value === form.status) || null}
                        onChange={(opt: any) => setForm({ ...form, status: opt?.value || 'idle' })}
                    />
                    <TextAreaInput label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What this agent does..." />

                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton variant="primary" type="submit" disabled={submitting}>
                            {submitting ? 'Saving...' : editMode ? 'Update Agent' : 'Create Agent'}
                        </DefaultButton>
                        <CancelButton onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</CancelButton>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Agent Details" maxWidth="48rem">
                {(agent || selectedAgent) && (() => {
                    const a = agent || selectedAgent!;
                    return (
                        <div className="space-y-5">
                            {/* Header */}
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200">
                                    <IconRobot size={24} className="text-gray-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">{a.name}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`h-2 w-2 rounded-full ${a.status === 'running' ? 'bg-green-500' : a.status === 'error' ? 'bg-red-500' : 'bg-gray-300'}`} />
                                        <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[a.status]}`}>{a.status}</span>
                                        <span className="text-gray-300">|</span>
                                        <span className="text-xs text-gray-500">{a.agent_type_name}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="flex gap-1 border-b border-gray-100">
                                {(['overview', 'tasks', 'logs'] as const).map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setViewTab(tab)}
                                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${viewTab === tab ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                                    >
                                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                    </button>
                                ))}
                            </div>

                            {/* Overview Tab */}
                            {viewTab === 'overview' && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <DetailField label="Total Tasks" value={a.total_tasks.toLocaleString()} icon={IconCheck} />
                                        <DetailField label="Success Rate" value={`${a.success_rate}%`} icon={IconActivity} />
                                        <DetailField label="Avg Response" value={`${a.avg_response_time}s`} icon={IconClock} />
                                        <DetailField label="Failed Tasks" value={String(a.failed_tasks)} icon={IconAlertTriangle} />
                                    </div>
                                    {a.description && (
                                        <div>
                                            <p className="text-xs font-medium text-gray-400 mb-1">Description</p>
                                            <p className="text-sm text-gray-700">{a.description}</p>
                                        </div>
                                    )}
                                    {a.last_run_at && (
                                        <DetailField label="Last Run" value={new Date(a.last_run_at).toLocaleString()} icon={IconClock} />
                                    )}
                                    <div className="flex gap-2 pt-3 border-t border-gray-100">
                                        <DefaultButton variant="primary" size="sm" onClick={() => { setViewOpen(false); openEdit(a); }}>Edit Agent</DefaultButton>
                                        <DefaultButton variant="outline" size="sm" onClick={() => handleToggle(a)}>
                                            {a.status === 'running' ? 'Pause' : 'Start'}
                                        </DefaultButton>
                                    </div>
                                </div>
                            )}

                            {/* Tasks Tab */}
                            {viewTab === 'tasks' && (
                                <div className="space-y-2 max-h-80 overflow-y-auto">
                                    {tasks.length === 0 ? (
                                        <p className="text-sm text-gray-400 text-center py-6">No tasks found</p>
                                    ) : (
                                        tasks.map((task: AgentTask) => (
                                            <div key={task.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">{task.title}</p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-xs text-gray-400">{task.task_type}</span>
                                                        <span className="text-gray-200">|</span>
                                                        <span className={`text-xs font-semibold uppercase ${TASK_STATUS_COLORS[task.status] || 'text-gray-500'}`}>{task.status.replace(/_/g, ' ')}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    {task.duration_seconds && (
                                                        <p className="text-xs text-gray-500">{task.duration_seconds}s</p>
                                                    )}
                                                    <p className="text-[10px] text-gray-400">{new Date(task.created_at).toLocaleString()}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* Logs Tab */}
                            {viewTab === 'logs' && (
                                <div className="space-y-1 max-h-80 overflow-y-auto font-mono text-xs">
                                    {logs.length === 0 ? (
                                        <p className="text-sm text-gray-400 text-center py-6 font-sans">No logs found</p>
                                    ) : (
                                        logs.map((log) => (
                                            <div key={log.id} className="flex items-start gap-2 py-1.5 border-b border-gray-50">
                                                <span className={`font-semibold uppercase w-14 shrink-0 ${LOG_LEVEL_COLORS[log.level] || 'text-gray-400'}`}>{log.level}</span>
                                                <span className="text-gray-600 flex-1">{log.message}</span>
                                                <span className="text-gray-300 shrink-0">{new Date(log.created_at).toLocaleTimeString()}</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })()}
            </Modal>

            {/* Delete Confirm */}
            <ConfirmDialog
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Delete Agent"
                message={`Are you sure you want to delete ${selectedAgent?.name}? This action cannot be undone.`}
                destructive
            />
        </div>
    );
}

function StatCard({ label, value, icon: Icon, alert, color = 'text-gray-400' }: { label: string; value: string | number; icon: any; alert?: boolean; color?: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
                <Icon size={18} className={alert ? 'text-red-500' : color} />
            </div>
            <p className={`text-xl font-bold ${alert ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}

function DetailField({ label, value, icon: Icon }: { label: string; value: string; icon?: any }) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-400">{label}</p>
            <div className="mt-0.5 flex items-center gap-1.5">
                {Icon && <Icon size={14} className="text-gray-400" />}
                <p className="text-sm font-medium text-gray-800">{value}</p>
            </div>
        </div>
    );
}
