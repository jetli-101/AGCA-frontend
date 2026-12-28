import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchProposals, fetchProposalStats, fetchProposalById,
    createProposal, updateProposal, deleteProposal,
    approveProposal, sendProposal, markProposalAccepted, markProposalRejected,
    Proposal,
} from '@/redux/slices/proposalSlice';
import { fetchCompanies } from '@/redux/slices/companySlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconFileDescription, IconCheck, IconSend, IconX,
    IconCurrencyDollar, IconClock, IconRobot, IconShieldCheck,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    draft: 'text-gray-500',
    pending_review: 'text-yellow-600',
    approved: 'text-blue-600',
    sent: 'text-purple-600',
    accepted: 'text-green-600',
    rejected: 'text-red-600',
    expired: 'text-gray-400',
};

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'pending_review', label: 'Pending Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'sent', label: 'Sent' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'rejected', label: 'Rejected' },
];

const TYPE_OPTIONS = [
    { value: 'software_development', label: 'Software Development' },
    { value: 'website_development', label: 'Website Development' },
    { value: 'mobile_application', label: 'Mobile Application' },
    { value: 'ecommerce_platform', label: 'E-Commerce Platform' },
    { value: 'saas_product', label: 'SaaS Product' },
    { value: 'ai_integration', label: 'AI Integration' },
    { value: 'business_automation', label: 'Business Automation' },
    { value: 'digital_transformation', label: 'Digital Transformation' },
    { value: 'consulting', label: 'Consulting' },
    { value: 'other', label: 'Other' },
];

const COMPLEXITY_OPTIONS = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'enterprise', label: 'Enterprise' },
];

const emptyForm = {
    title: '',
    company: '',
    proposal_type: 'software_development',
    status: 'draft',
    complexity: 'medium',
    estimated_value: '',
    currency: 'USD',
    estimated_timeline: '',
    client_background: '',
    business_problem: '',
    proposed_solution: '',
    recommended_technology: '',
    key_features: '',
    business_benefits: '',
    notes: '',
    expires_at: '',
};

export default function ProposalsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { proposals, proposal, stats, loading } = useSelector((state: RootState) => state.proposals);
    const { companies } = useSelector((state: RootState) => state.companies);

    const [formOpen, setFormOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        dispatch(fetchProposals());
        dispatch(fetchProposalStats());
        dispatch(fetchCompanies());
    }, [dispatch]);

    const proposalList = useMemo(() => (Array.isArray(proposals) ? proposals : []), [proposals]);

    const companyOptions = useMemo(() =>
        (Array.isArray(companies) ? companies : []).map((c: any) => ({ value: c.id, label: c.name })),
    [companies]);

    const analytics = useMemo(() => ({
        total: stats?.total ?? proposalList.length,
        pending: stats?.pending_review ?? 0,
        sent: stats?.sent ?? 0,
        totalValue: stats?.total_value ?? 0,
    }), [stats, proposalList]);

    const resetForm = () => setForm(emptyForm);

    const formatCurrency = (value: number) => {
        if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
        return `$${value}`;
    };

    const openCreate = () => { resetForm(); setEditMode(false); setFormOpen(true); };

    const openEdit = (p: Proposal) => {
        setForm({
            title: p.title,
            company: p.company || '',
            proposal_type: p.proposal_type,
            status: p.status,
            complexity: p.complexity,
            estimated_value: p.estimated_value || '',
            currency: p.currency || 'USD',
            estimated_timeline: p.estimated_timeline || '',
            client_background: p.client_background || '',
            business_problem: p.business_problem || '',
            proposed_solution: p.proposed_solution || '',
            recommended_technology: p.recommended_technology || '',
            key_features: p.key_features || '',
            business_benefits: p.business_benefits || '',
            notes: p.notes || '',
            expires_at: p.expires_at || '',
        });
        setSelectedProposal(p);
        setEditMode(true);
        setFormOpen(true);
    };

    const openView = (p: Proposal) => {
        setSelectedProposal(p);
        dispatch(fetchProposalById(p.id));
        setViewOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload: any = { ...form };
            if (!payload.company) delete payload.company;
            if (!payload.estimated_value) delete payload.estimated_value;
            if (!payload.expires_at) delete payload.expires_at;

            if (editMode && selectedProposal) {
                await dispatch(updateProposal({ id: selectedProposal.id, data: payload })).unwrap();
                toast.success('Proposal updated');
            } else {
                await dispatch(createProposal(payload)).unwrap();
                toast.success('Proposal created');
            }
            setFormOpen(false);
            resetForm();
            dispatch(fetchProposals());
            dispatch(fetchProposalStats());
        } catch (err: any) {
            const msg = typeof err === 'object' ? Object.values(err).flat().join(', ') : String(err);
            toast.error(msg || 'Operation failed');
        }
        setSubmitting(false);
    };

    const handleDelete = async () => {
        if (!selectedProposal) return;
        try {
            await dispatch(deleteProposal(selectedProposal.id)).unwrap();
            toast.success('Proposal deleted');
            dispatch(fetchProposalStats());
        } catch { toast.error('Failed to delete'); }
        setConfirmOpen(false);
        setSelectedProposal(null);
    };

    const handleAction = async (action: string, p: Proposal) => {
        try {
            if (action === 'approve') await dispatch(approveProposal(p.id)).unwrap();
            if (action === 'send') await dispatch(sendProposal(p.id)).unwrap();
            if (action === 'accept') await dispatch(markProposalAccepted(p.id)).unwrap();
            if (action === 'reject') await dispatch(markProposalRejected(p.id)).unwrap();
            toast.success(`Proposal ${action}ed`);
            dispatch(fetchProposalStats());
        } catch { toast.error(`Failed to ${action} proposal`); }
    };

    const columns: Column[] = [
        {
            accessor: 'title', title: 'Proposal',
            render: (row: Proposal) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200">
                        {row.generated_by_agent ? <IconRobot size={14} className="text-purple-400" /> : <IconFileDescription size={14} className="text-gray-400" />}
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800 line-clamp-1">{row.title}</p>
                        <p className="text-xs text-gray-400">{row.company_name || '—'}</p>
                    </div>
                </div>
            ),
        },
        {
            accessor: 'proposal_type', title: 'Type',
            render: (row: Proposal) => (
                <span className="text-xs text-gray-600">{row.proposal_type.replace(/_/g, ' ')}</span>
            ),
        },
        {
            accessor: 'status', title: 'Status',
            render: (row: Proposal) => (
                <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[row.status] || 'text-gray-500'}`}>
                    {row.status.replace(/_/g, ' ')}
                </span>
            ),
        },
        {
            accessor: 'complexity', title: 'Complexity',
            render: (row: Proposal) => (
                <span className="text-xs font-semibold uppercase text-gray-600">{row.complexity}</span>
            ),
        },
        {
            accessor: 'estimated_value', title: 'Value',
            render: (row: Proposal) => (
                <span className="text-sm font-medium text-gray-700">
                    {row.estimated_value ? formatCurrency(parseFloat(row.estimated_value)) : '—'}
                </span>
            ),
        },
        {
            accessor: 'estimated_timeline', title: 'Timeline',
            render: (row: Proposal) => (
                <span className="text-xs text-gray-500">{row.estimated_timeline || '—'}</span>
            ),
        },
        {
            accessor: 'created_at', title: 'Created',
            render: (row: Proposal) => (
                <span className="text-xs text-gray-500">{new Date(row.created_at).toLocaleDateString()}</span>
            ),
        },
    ];

    const actions = (row: Proposal) => (
        <>
            <button onClick={() => openView(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => openEdit(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEdit size={16} /> Edit
            </button>
            {(row.status === 'draft' || row.status === 'pending_review') && (
                <button onClick={() => handleAction('approve', row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-gray-50">
                    <IconShieldCheck size={16} /> Approve
                </button>
            )}
            {row.status === 'approved' && (
                <button onClick={() => handleAction('send', row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-purple-600 hover:bg-gray-50">
                    <IconSend size={16} /> Send
                </button>
            )}
            {row.status === 'sent' && (
                <>
                    <button onClick={() => handleAction('accept', row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-green-600 hover:bg-gray-50">
                        <IconCheck size={16} /> Mark Accepted
                    </button>
                    <button onClick={() => handleAction('reject', row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-orange-600 hover:bg-gray-50">
                        <IconX size={16} /> Mark Rejected
                    </button>
                </>
            )}
            <button onClick={() => { setSelectedProposal(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Proposals</h1>
                    <p className="mt-1 text-sm text-gray-500">Create, review, and track business proposals.</p>
                </div>
                <div className="flex gap-2">
                    <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                        New Proposal
                    </DefaultButton>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Proposals" value={analytics.total} icon={IconFileDescription} color="text-blue-600" />
                <StatCard label="Pending Review" value={analytics.pending} icon={IconClock} alert={analytics.pending > 0} color="text-yellow-600" />
                <StatCard label="Sent" value={analytics.sent} icon={IconSend} color="text-purple-600" />
                <StatCard label="Total Value" value={formatCurrency(analytics.totalValue)} icon={IconCurrencyDollar} color="text-green-600" />
            </div>

            <div className="flex items-center gap-2 mb-2">
                <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                    New Proposal
                </DefaultButton>
            </div>

            <DataGrid
                columns={columns}
                data={proposalList}
                title="All Proposals"
                loading={loading}
                onRefresh={() => { dispatch(fetchProposals()); dispatch(fetchProposalStats()); }}
                actions={actions}
                idAccessor="id"
            />

            {/* Create/Edit Modal */}
            <Modal isOpen={formOpen} onClose={() => { setFormOpen(false); resetForm(); }} title={editMode ? 'Edit Proposal' : 'New Proposal'} maxWidth="48rem">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <TextInput label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Proposal title" required />
                    <div className="grid grid-cols-2 gap-4">
                        <SelectInput label="Company" options={companyOptions} value={companyOptions.find((o: any) => o.value === form.company) || null} onChange={(opt: any) => setForm({ ...form, company: opt?.value || '' })} placeholder="Select company..." isClearable />
                        <SelectInput label="Type" options={TYPE_OPTIONS} value={TYPE_OPTIONS.find((o) => o.value === form.proposal_type) || null} onChange={(opt: any) => setForm({ ...form, proposal_type: opt?.value || 'software_development' })} />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <SelectInput label="Complexity" options={COMPLEXITY_OPTIONS} value={COMPLEXITY_OPTIONS.find((o) => o.value === form.complexity) || null} onChange={(opt: any) => setForm({ ...form, complexity: opt?.value || 'medium' })} />
                        <TextInput label="Estimated Value" type="number" value={form.estimated_value} onChange={(e) => setForm({ ...form, estimated_value: e.target.value })} placeholder="0.00" />
                        <TextInput label="Timeline" value={form.estimated_timeline} onChange={(e) => setForm({ ...form, estimated_timeline: e.target.value })} placeholder="e.g. 3-4 months" />
                    </div>

                    <p className="text-xs font-semibold uppercase text-gray-400 pt-2">Proposal Content</p>
                    <TextAreaInput label="Client Background" value={form.client_background} onChange={(e) => setForm({ ...form, client_background: e.target.value })} placeholder="Background about the client..." />
                    <TextAreaInput label="Business Problem" value={form.business_problem} onChange={(e) => setForm({ ...form, business_problem: e.target.value })} placeholder="What problem are we solving?" />
                    <TextAreaInput label="Proposed Solution" value={form.proposed_solution} onChange={(e) => setForm({ ...form, proposed_solution: e.target.value })} placeholder="Our proposed solution..." />
                    <TextAreaInput label="Recommended Technology" value={form.recommended_technology} onChange={(e) => setForm({ ...form, recommended_technology: e.target.value })} placeholder="Tech stack recommendation..." />
                    <TextAreaInput label="Key Features" value={form.key_features} onChange={(e) => setForm({ ...form, key_features: e.target.value })} placeholder="Main features to build..." />
                    <TextAreaInput label="Business Benefits" value={form.business_benefits} onChange={(e) => setForm({ ...form, business_benefits: e.target.value })} placeholder="Expected business impact..." />
                    <TextAreaInput label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes..." />

                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton variant="primary" type="submit" disabled={submitting}>
                            {submitting ? 'Saving...' : editMode ? 'Update Proposal' : 'Create Proposal'}
                        </DefaultButton>
                        <CancelButton onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</CancelButton>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Proposal Details" maxWidth="48rem">
                {(proposal || selectedProposal) && (() => {
                    const p = proposal || selectedProposal!;
                    return (
                        <div className="space-y-5">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200">
                                    {p.generated_by_agent ? <IconRobot size={24} className="text-purple-400" /> : <IconFileDescription size={24} className="text-gray-400" />}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">{p.title}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[p.status]}`}>{p.status.replace(/_/g, ' ')}</span>
                                        <span className="text-gray-300">|</span>
                                        <span className="text-xs text-gray-500">{p.proposal_type.replace(/_/g, ' ')}</span>
                                        {p.generated_by_agent && (
                                            <>
                                                <span className="text-gray-300">|</span>
                                                <span className="text-xs text-purple-500">AI Generated</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <DetailField label="Company" value={p.company_name || '—'} />
                                <DetailField label="Complexity" value={p.complexity} />
                                <DetailField label="Estimated Value" value={p.estimated_value ? `${p.currency} ${formatCurrency(parseFloat(p.estimated_value))}` : '—'} />
                                <DetailField label="Timeline" value={p.estimated_timeline || '—'} />
                            </div>

                            {p.client_background && <Section title="Client Background" content={p.client_background} />}
                            {p.business_problem && <Section title="Business Problem" content={p.business_problem} />}
                            {p.proposed_solution && <Section title="Proposed Solution" content={p.proposed_solution} />}
                            {p.recommended_technology && <Section title="Recommended Technology" content={p.recommended_technology} />}
                            {p.key_features && <Section title="Key Features" content={p.key_features} />}
                            {p.business_benefits && <Section title="Business Benefits" content={p.business_benefits} />}
                            {p.notes && <Section title="Notes" content={p.notes} />}

                            <div className="flex gap-2 pt-3 border-t border-gray-100">
                                <DefaultButton variant="primary" size="sm" onClick={() => { setViewOpen(false); openEdit(p); }}>Edit</DefaultButton>
                                {(p.status === 'draft' || p.status === 'pending_review') && (
                                    <DefaultButton variant="outline" size="sm" onClick={() => { handleAction('approve', p); setViewOpen(false); }}>Approve</DefaultButton>
                                )}
                                {p.status === 'approved' && (
                                    <DefaultButton variant="outline" size="sm" onClick={() => { handleAction('send', p); setViewOpen(false); }}>Send</DefaultButton>
                                )}
                            </div>
                        </div>
                    );
                })()}
            </Modal>

            <ConfirmDialog
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Delete Proposal"
                message={`Are you sure you want to delete "${selectedProposal?.title}"?`}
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

function DetailField({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-400">{label}</p>
            <p className="mt-0.5 text-sm font-medium text-gray-800">{value}</p>
        </div>
    );
}

function Section({ title, content }: { title: string; content: string }) {
    return (
        <div>
            <p className="text-xs font-semibold uppercase text-gray-400 mb-1">{title}</p>
            <p className="text-sm text-gray-700 whitespace-pre-line">{content}</p>
        </div>
    );
}
