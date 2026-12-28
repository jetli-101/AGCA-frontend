import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchDeals, fetchStages, fetchDealStats, fetchDealBoard,
    createDeal, updateDeal, deleteDeal, moveDealStage,
    Deal, PipelineStage, BoardColumn,
} from '@/redux/slices/pipelineSlice';
import { fetchCompanies } from '@/redux/slices/companySlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import { fetchLeads } from '@/redux/slices/leadsSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import Breadcrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconCurrencyDollar, IconTarget, IconTrendingUp,
    IconCheck, IconBriefcase, IconArrowRight,
    IconLayoutKanban, IconList,
} from '@tabler/icons-react';

const PRIORITY_COLORS: Record<string, string> = {
    low: 'text-gray-500',
    medium: 'text-blue-600',
    high: 'text-orange-600',
    urgent: 'text-red-600',
};

const PRIORITY_OPTIONS = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
];

const CURRENCY_OPTIONS = ['USD','EUR','GBP','UGX','KES','NGN','ZAR','AED','INR','CAD','AUD'].map((c) => ({ value: c, label: c }));

export default function PipelinePage() {
    const dispatch = useDispatch<AppDispatch>();
    const { deals, stages, stats, board, loading, boardLoading } = useSelector((s: RootState) => s.pipeline);
    const { companies } = useSelector((s: RootState) => s.companies);
    const { users } = useSelector((s: RootState) => s.users);
    const { leads } = useSelector((s: RootState) => s.leads);

    const [view, setView] = useState<'list' | 'board'>('list');
    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [moveOpen, setMoveOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selected, setSelected] = useState<Deal | null>(null);
    const [form, setForm] = useState<Record<string, any>>({});

    useEffect(() => {
        dispatch(fetchDeals());
        dispatch(fetchStages());
        dispatch(fetchDealStats());
        dispatch(fetchDealBoard());
        dispatch(fetchCompanies());
        dispatch(fetchAllUsers());
        dispatch(fetchLeads());
    }, [dispatch]);

    const stageOptions = useMemo(() => stages.filter((s) => s.is_active).map((s) => ({ value: s.id, label: s.name })), [stages]);
    const companyOptions = useMemo(() => (Array.isArray(companies) ? companies : []).map((c: any) => ({ value: c.id, label: c.name })), [companies]);
    const leadOptions = useMemo(() => (Array.isArray(leads) ? leads : []).map((l: any) => ({ value: l.id, label: l.full_name || `${l.first_name} ${l.last_name}` })), [leads]);
    const userOptions = useMemo(() => (Array.isArray(users) ? users : []).map((u: any) => ({ value: u.id, label: u.full_name || `${u.first_name} ${u.last_name}` })), [users]);

    const analytics = useMemo(() => {
        if (!stats) return { total: 0, totalValue: 0, weighted: 0, avgValue: 0, won: 0, lost: 0, openCount: 0, openValue: 0, winRate: 0, overdue: 0 };
        return {
            total: stats.total, totalValue: stats.total_value, weighted: stats.weighted_value,
            avgValue: stats.avg_value, won: stats.won, lost: stats.lost,
            openCount: stats.open_count, openValue: stats.open_value, winRate: stats.win_rate, overdue: stats.overdue,
        };
    }, [stats]);

    const formatCurrency = (v: number) => {
        if (v >= 1000000) return `$${(v / 1000000).toFixed(1)}M`;
        if (v >= 1000) return `$${(v / 1000).toFixed(0)}K`;
        return `$${v.toFixed(0)}`;
    };

    const refreshAll = () => {
        dispatch(fetchDeals());
        dispatch(fetchDealStats());
        dispatch(fetchDealBoard());
    };

    const columns: Column[] = [
        { accessor: 'title', title: 'Deal', sortable: true },
        { accessor: 'company_name', title: 'Company', sortable: true, render: (row: Deal) => row.company_name || '-' },
        { accessor: 'stage_name', title: 'Stage', sortable: true, render: (row: Deal) => (
            <span className="text-sm font-medium" style={{ color: row.stage_color }}>{row.stage_name}</span>
        )},
        { accessor: 'value', title: 'Value', sortable: true, render: (row: Deal) => `${row.currency} ${Number(row.value).toLocaleString()}` },
        { accessor: 'priority', title: 'Priority', sortable: true, render: (row: Deal) => (
            <span className={`text-sm font-medium capitalize ${PRIORITY_COLORS[row.priority] || ''}`}>{row.priority}</span>
        )},
        { accessor: 'probability', title: 'Prob.', sortable: true, render: (row: Deal) => `${row.probability}%` },
        { accessor: 'owner_name', title: 'Owner', sortable: true, render: (row: Deal) => row.owner_name || '-' },
        { accessor: 'expected_close_date', title: 'Close Date', sortable: true, render: (row: Deal) => row.expected_close_date ? new Date(row.expected_close_date).toLocaleDateString() : '-' },
    ];

    const actions = (row: Deal) => (
        <>
            <button onClick={() => { setSelected(row); setViewOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => openEdit(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEdit size={16} /> Edit
            </button>
            <button onClick={() => { setSelected(row); setMoveOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconArrowRight size={16} /> Move Stage
            </button>
            <button onClick={() => { setSelected(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    const openEdit = (row: Deal) => {
        setSelected(row);
        setForm({
            title: row.title, description: row.description,
            lead: row.lead || '', company: row.company || '',
            stage: row.stage, value: row.value, currency: row.currency,
            priority: row.priority, probability: row.probability,
            expected_close_date: row.expected_close_date || '',
            owner: row.owner || '', source: row.source,
        });
        setEditOpen(true);
    };

    const handleCreate = async () => {
        try {
            await dispatch(createDeal(form)).unwrap();
            toast.success('Deal created');
            setCreateOpen(false);
            setForm({});
            refreshAll();
        } catch { toast.error('Failed to create deal'); }
    };

    const handleUpdate = async () => {
        if (!selected) return;
        try {
            await dispatch(updateDeal({ id: selected.id, data: form })).unwrap();
            toast.success('Deal updated');
            setEditOpen(false);
            refreshAll();
        } catch { toast.error('Failed to update deal'); }
    };

    const handleDelete = async () => {
        if (!selected) return;
        try {
            await dispatch(deleteDeal(selected.id)).unwrap();
            toast.success('Deal deleted');
            setConfirmOpen(false);
            refreshAll();
        } catch { toast.error('Failed to delete deal'); }
    };

    const handleMoveStage = async (stageId: string) => {
        if (!selected) return;
        try {
            await dispatch(moveDealStage({ id: selected.id, stageId })).unwrap();
            toast.success('Deal moved');
            setMoveOpen(false);
            refreshAll();
        } catch { toast.error('Failed to move deal'); }
    };

    const openCreate = () => {
        setForm({ stage: stages[0]?.id || '', currency: 'USD', priority: 'medium', probability: stages[0]?.probability || 0 });
        setCreateOpen(true);
    };

    const DealForm = ({ onSubmit, submitLabel }: { onSubmit: () => void; submitLabel: string }) => (
        <div className="space-y-4">
            <TextInput label="Deal Title" value={form.title || ''} onChange={(e: any) => setForm({ ...form, title: e.target.value })} required />
            <TextAreaInput label="Description" value={form.description || ''} onChange={(e: any) => setForm({ ...form, description: e.target.value })} rows={2} />
            <div className="grid grid-cols-2 gap-3">
                <SelectInput
                    label="Stage"
                    options={stageOptions}
                    value={stageOptions.find((o) => o.value === form.stage) || null}
                    onChange={(val: any) => {
                        const st = stages.find((s) => s.id === val?.value);
                        setForm({ ...form, stage: val?.value || '', probability: st?.probability || form.probability });
                    }}
                />
                <SelectInput
                    label="Priority"
                    options={PRIORITY_OPTIONS}
                    value={PRIORITY_OPTIONS.find((o) => o.value === form.priority) || null}
                    onChange={(val: any) => setForm({ ...form, priority: val?.value || 'medium' })}
                />
            </div>
            <div className="grid grid-cols-3 gap-3">
                <TextInput label="Value" type="number" value={form.value || ''} onChange={(e: any) => setForm({ ...form, value: e.target.value })} />
                <SelectInput
                    label="Currency"
                    options={CURRENCY_OPTIONS}
                    value={CURRENCY_OPTIONS.find((o) => o.value === form.currency) || null}
                    onChange={(val: any) => setForm({ ...form, currency: val?.value || 'USD' })}
                />
                <TextInput label="Probability %" type="number" value={form.probability ?? ''} onChange={(e: any) => setForm({ ...form, probability: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
                <SelectInput
                    label="Company"
                    options={companyOptions}
                    value={companyOptions.find((o) => o.value === form.company) || null}
                    onChange={(val: any) => setForm({ ...form, company: val?.value || '' })}
                    isClearable
                />
                <SelectInput
                    label="Lead"
                    options={leadOptions}
                    value={leadOptions.find((o) => o.value === form.lead) || null}
                    onChange={(val: any) => setForm({ ...form, lead: val?.value || '' })}
                    isClearable
                />
            </div>
            <div className="grid grid-cols-2 gap-3">
                <SelectInput
                    label="Owner"
                    options={userOptions}
                    value={userOptions.find((o) => o.value === form.owner) || null}
                    onChange={(val: any) => setForm({ ...form, owner: val?.value || '' })}
                    isClearable
                />
                <TextInput label="Expected Close" type="date" value={form.expected_close_date || ''} onChange={(e: any) => setForm({ ...form, expected_close_date: e.target.value })} />
            </div>
            <TextInput label="Source" value={form.source || ''} onChange={(e: any) => setForm({ ...form, source: e.target.value })} />
            <div className="flex gap-2 pt-2 border-t border-gray-100">
                <DefaultButton variant="primary" onClick={onSubmit}>{submitLabel}</DefaultButton>
                <CancelButton onClick={() => { setCreateOpen(false); setEditOpen(false); }}>Cancel</CancelButton>
            </div>
        </div>
    );

    return (
        <div className="space-y-4">
            <Breadcrumb />

            <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-gray-900">Sales Pipeline</h1>
                <div className="flex items-center gap-2">
                    <button onClick={() => setView('list')} className={`rounded-lg p-2 ${view === 'list' ? 'text-orange-600' : 'text-gray-400'}`}>
                        <IconList size={20} />
                    </button>
                    <button onClick={() => setView('board')} className={`rounded-lg p-2 ${view === 'board' ? 'text-orange-600' : 'text-gray-400'}`}>
                        <IconLayoutKanban size={20} />
                    </button>
                    <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>New Deal</DefaultButton>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                <StatCard label="Total Deals" value={analytics.total} icon={IconBriefcase} color="text-blue-600" />
                <StatCard label="Open Pipeline" value={formatCurrency(analytics.openValue)} icon={IconCurrencyDollar} color="text-orange-600" />
                <StatCard label="Weighted Value" value={formatCurrency(analytics.weighted)} icon={IconTrendingUp} color="text-purple-600" />
                <StatCard label="Won" value={analytics.won} icon={IconCheck} color="text-emerald-600" />
                <StatCard label="Win Rate" value={`${analytics.winRate}%`} icon={IconTarget} color="text-cyan-600" />
            </div>

            {view === 'list' ? (
                <DataGrid
                    title="Deals"
                    columns={columns}
                    data={deals}
                    searchable
                    sortable
                    paginate
                    rowsPerPage={15}
                    exportable
                    printable
                    actions={actions}
                    loading={loading}
                    onRefresh={refreshAll}
                    onRowClick={(row: Deal) => { setSelected(row); setViewOpen(true); }}
                    emptyMessage="No deals found"
                />
            ) : (
                <BoardView
                    board={board}
                    loading={boardLoading}
                    onDealClick={(deal: Deal) => { setSelected(deal); setViewOpen(true); }}
                />
            )}

            {/* Create Modal */}
            <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Deal" maxWidth="600px">
                <DealForm onSubmit={handleCreate} submitLabel="Create Deal" />
            </Modal>

            {/* Edit Modal */}
            <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Deal" maxWidth="600px">
                <DealForm onSubmit={handleUpdate} submitLabel="Save Changes" />
            </Modal>

            {/* View Modal */}
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Deal Details" maxWidth="700px" showClose>
                {selected && (
                    <div className="space-y-4">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{selected.title}</h3>
                                {selected.description && <p className="mt-1 text-sm text-gray-500">{selected.description}</p>}
                            </div>
                            <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ color: selected.stage_color }}>
                                {selected.stage_name}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <DetailField label="Value" value={`${selected.currency} ${Number(selected.value).toLocaleString()}`} />
                            <DetailField label="Weighted Value" value={`${selected.currency} ${Number(selected.weighted_value).toLocaleString()}`} />
                            <DetailField label="Probability" value={`${selected.probability}%`} />
                            <DetailField label="Priority" value={selected.priority} />
                            <DetailField label="Owner" value={selected.owner_name || 'Unassigned'} />
                            <DetailField label="Company" value={selected.company_name || '-'} />
                            <DetailField label="Lead" value={selected.lead_name || '-'} />
                            <DetailField label="Source" value={selected.source || '-'} />
                            <DetailField label="Expected Close" value={selected.expected_close_date ? new Date(selected.expected_close_date).toLocaleDateString() : '-'} />
                            {selected.actual_close_date && <DetailField label="Closed On" value={new Date(selected.actual_close_date).toLocaleDateString()} />}
                            {selected.lost_reason && <DetailField label="Lost Reason" value={selected.lost_reason} />}
                            <DetailField label="Created" value={new Date(selected.created_at).toLocaleDateString()} />
                        </div>

                        {selected.activities && selected.activities.length > 0 && (
                            <div>
                                <h4 className="mb-2 text-sm font-semibold text-gray-700">Recent Activity</h4>
                                <div className="max-h-48 space-y-2 overflow-y-auto">
                                    {selected.activities.map((a: any) => (
                                        <div key={a.id} className="flex items-start gap-2 text-sm">
                                            <span className="mt-0.5 text-xs text-gray-400">{new Date(a.created_at).toLocaleDateString()}</span>
                                            <div>
                                                <span className="font-medium text-gray-700">{a.title}</span>
                                                {a.description && <p className="text-xs text-gray-500">{a.description}</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {/* Move Stage Modal */}
            <Modal isOpen={moveOpen} onClose={() => setMoveOpen(false)} title="Move Deal to Stage" maxWidth="400px">
                <div className="space-y-2">
                    {stages.filter((s) => s.is_active).map((s) => (
                        <button
                            key={s.id}
                            onClick={() => handleMoveStage(s.id)}
                            disabled={selected?.stage === s.id}
                            className={`flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors ${
                                selected?.stage === s.id ? 'border-gray-200 text-gray-400' : 'border-gray-100 hover:border-orange-200'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }}></span>
                                <span className="text-sm font-medium text-gray-800">{s.name}</span>
                            </div>
                            <span className="text-xs text-gray-400">{s.probability}%</span>
                        </button>
                    ))}
                </div>
            </Modal>

            {/* Delete Confirm */}
            <ConfirmDialog
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Delete Deal"
                message={`Are you sure you want to delete "${selected?.title}"?`}
                destructive
            />
        </div>
    );
}

function StatCard({ label, value, icon: Icon, color = 'text-gray-400' }: { label: string; value: string | number; icon: any; color?: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
                <Icon size={18} className={color} />
            </div>
            <p className="text-xl font-bold text-gray-900">{value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{label}</p>
        </div>
    );
}

function DetailField({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-400">{label}</p>
            <p className="mt-0.5 text-sm font-medium text-gray-800">{value}</p>
        </div>
    );
}

function BoardView({ board, loading, onDealClick }: {
    board: BoardColumn[];
    loading: boolean;
    onDealClick: (d: Deal) => void;
}) {
    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600"></div>
            </div>
        );
    }

    return (
        <div className="flex gap-3 overflow-x-auto pb-4">
            {board.map((col) => (
                <div key={col.stage.id} className="w-72 shrink-0 rounded-xl border border-gray-100 bg-gray-50">
                    <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2.5">
                        <div className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: col.stage.color }}></span>
                            <span className="text-sm font-semibold text-gray-800">{col.stage.name}</span>
                        </div>
                        <span className="text-xs text-gray-400">{col.deals.length}</span>
                    </div>
                    <div className="max-h-[60vh] space-y-2 overflow-y-auto p-2">
                        {col.deals.map((deal) => (
                            <div
                                key={deal.id}
                                className="cursor-pointer rounded-lg border border-gray-100 bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
                                onClick={() => onDealClick(deal)}
                            >
                                <p className="text-sm font-medium text-gray-800">{deal.title}</p>
                                {deal.company_name && <p className="mt-0.5 text-xs text-gray-400">{deal.company_name}</p>}
                                <div className="mt-2 flex items-center justify-between">
                                    <span className="text-sm font-semibold text-gray-900">{deal.currency} {Number(deal.value).toLocaleString()}</span>
                                    <span className={`text-xs font-medium capitalize ${PRIORITY_COLORS[deal.priority] || ''}`}>{deal.priority}</span>
                                </div>
                                {deal.expected_close_date && (
                                    <p className="mt-1 text-xs text-gray-400">
                                        Close: {new Date(deal.expected_close_date).toLocaleDateString()}
                                    </p>
                                )}
                                {deal.owner_name && <p className="mt-1 text-xs text-gray-400">{deal.owner_name}</p>}
                            </div>
                        ))}
                        {col.deals.length === 0 && (
                            <p className="py-8 text-center text-xs text-gray-400">No deals</p>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
