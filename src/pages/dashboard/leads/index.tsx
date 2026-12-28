import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchLeads, fetchLeadSources, fetchLeadTags, fetchLeadStats,
    createLead, updateLead, deleteLead, convertLead, markLeadLost,
    Lead,
} from '@/redux/slices/leadsSlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconUsers, IconTarget, IconTrendingUp, IconCurrencyDollar,
    IconStar, IconCalendarEvent, IconCheck, IconX,
    IconBriefcase, IconWorld, IconBuilding, IconMail,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    new: 'text-blue-600',
    contacted: 'text-yellow-600',
    qualified: 'text-green-600',
    unqualified: 'text-gray-500',
    nurturing: 'text-purple-600',
    converted: 'text-emerald-600',
    lost: 'text-red-600',
};

const PRIORITY_COLORS: Record<string, string> = {
    low: 'text-gray-500',
    medium: 'text-blue-600',
    high: 'text-orange-600',
    urgent: 'text-red-600',
};

const STATUS_OPTIONS = [
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'qualified', label: 'Qualified' },
    { value: 'unqualified', label: 'Unqualified' },
    { value: 'nurturing', label: 'Nurturing' },
    { value: 'converted', label: 'Converted' },
    { value: 'lost', label: 'Lost' },
];

const PRIORITY_OPTIONS = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
];

const COMPANY_SIZE_OPTIONS = [
    { value: '1-10', label: '1-10' },
    { value: '11-50', label: '11-50' },
    { value: '50-100', label: '50-100' },
    { value: '100-200', label: '100-200' },
    { value: '200-500', label: '200-500' },
    { value: '500-1000', label: '500-1000' },
    { value: '1000-5000', label: '1,000-5,000' },
    { value: '5000+', label: '5,000+' },
];

const emptyForm = {
    first_name: '', last_name: '', email: '', phone: '', job_title: '', linkedin_url: '',
    company_name: '', company_website: '', company_size: '', industry: '', country: '', city: '',
    status: 'new', priority: 'medium', score: 0, source: '', assigned_to: '',
    estimated_value: 0, currency: 'USD', notes: '', next_follow_up: '',
    tag_ids: [] as string[],
};

export default function LeadsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { leads, sources, tags, stats, loading } = useSelector((state: RootState) => state.leads);
    const { users } = useSelector((state: RootState) => state.users);

    const [formOpen, setFormOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [lostOpen, setLostOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [lostReason, setLostReason] = useState('');

    useEffect(() => {
        dispatch(fetchLeads());
        dispatch(fetchLeadSources());
        dispatch(fetchLeadTags());
        dispatch(fetchLeadStats());
        dispatch(fetchAllUsers());
    }, [dispatch]);

    const leadList = useMemo(() => (Array.isArray(leads) ? leads : []), [leads]);

    const analytics = useMemo(() => ({
        total: stats?.total ?? leadList.length,
        newLeads: stats?.new ?? leadList.filter((l) => l.status === 'new').length,
        qualified: stats?.qualified ?? leadList.filter((l) => l.status === 'qualified').length,
        converted: stats?.converted ?? leadList.filter((l) => l.status === 'converted').length,
        totalValue: stats?.total_value ?? 0,
        conversionRate: stats?.conversion_rate ?? 0,
        avgScore: stats?.avg_score ?? 0,
        overdue: stats?.overdue_follow_ups ?? 0,
    }), [stats, leadList]);

    const sourceOptions = useMemo(() => sources.map((s) => ({ value: s.id, label: s.name })), [sources]);
    const tagOptions = useMemo(() => tags.map((t) => ({ value: t.id, label: t.name })), [tags]);
    const userOptions = useMemo(() =>
        (Array.isArray(users) ? users : []).map((u: any) => ({ value: u.id, label: u.full_name || u.email })),
    [users]);

    const resetForm = () => setForm(emptyForm);

    const openCreate = () => {
        resetForm();
        setEditMode(false);
        setFormOpen(true);
    };

    const openEdit = (lead: Lead) => {
        setForm({
            first_name: lead.first_name,
            last_name: lead.last_name,
            email: lead.email,
            phone: lead.phone || '',
            job_title: lead.job_title || '',
            linkedin_url: lead.linkedin_url || '',
            company_name: lead.company_name || '',
            company_website: lead.company_website || '',
            company_size: lead.company_size || '',
            industry: lead.industry || '',
            country: lead.country || '',
            city: lead.city || '',
            status: lead.status,
            priority: lead.priority,
            score: lead.score,
            source: lead.source || '',
            assigned_to: lead.assigned_to || '',
            estimated_value: lead.estimated_value || 0,
            currency: lead.currency || 'USD',
            notes: lead.notes || '',
            next_follow_up: lead.next_follow_up ? lead.next_follow_up.slice(0, 16) : '',
            tag_ids: lead.tags?.map((t) => t.id) || [],
        });
        setSelectedLead(lead);
        setEditMode(true);
        setFormOpen(true);
    };

    const openView = (lead: Lead) => {
        setSelectedLead(lead);
        setViewOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload: any = { ...form };
            if (!payload.source) delete payload.source;
            if (!payload.assigned_to) delete payload.assigned_to;
            if (!payload.next_follow_up) delete payload.next_follow_up;

            if (editMode && selectedLead) {
                await dispatch(updateLead({ id: selectedLead.id, data: payload })).unwrap();
                toast.success('Lead updated successfully');
            } else {
                await dispatch(createLead(payload)).unwrap();
                toast.success('Lead created successfully');
            }
            setFormOpen(false);
            resetForm();
            dispatch(fetchLeads());
            dispatch(fetchLeadStats());
        } catch (err: any) {
            const msg = typeof err === 'object' ? Object.values(err).flat().join(', ') : String(err);
            toast.error(msg || 'Operation failed');
        }
        setSubmitting(false);
    };

    const handleDelete = async () => {
        if (!selectedLead) return;
        try {
            await dispatch(deleteLead(selectedLead.id)).unwrap();
            toast.success('Lead deleted');
            dispatch(fetchLeadStats());
        } catch {
            toast.error('Failed to delete lead');
        }
        setConfirmOpen(false);
        setSelectedLead(null);
    };

    const handleConvert = async (lead: Lead) => {
        try {
            await dispatch(convertLead(lead.id)).unwrap();
            toast.success('Lead converted successfully');
            dispatch(fetchLeads());
            dispatch(fetchLeadStats());
        } catch {
            toast.error('Failed to convert lead');
        }
    };

    const handleMarkLost = async () => {
        if (!selectedLead) return;
        try {
            await dispatch(markLeadLost({ id: selectedLead.id, reason: lostReason })).unwrap();
            toast.success('Lead marked as lost');
            dispatch(fetchLeads());
            dispatch(fetchLeadStats());
        } catch {
            toast.error('Failed to mark lead as lost');
        }
        setLostOpen(false);
        setLostReason('');
        setSelectedLead(null);
    };

    const formatCurrency = (value: number) => {
        if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
        return `$${value}`;
    };

    const columns: Column[] = [
        {
            accessor: 'full_name', title: 'Lead',
            render: (row: Lead) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200">
                        <span className="text-xs font-semibold text-gray-500">
                            {row.first_name?.[0]}{row.last_name?.[0]}
                        </span>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800">{row.full_name}</p>
                        <p className="text-xs text-gray-400">{row.email}</p>
                    </div>
                </div>
            ),
        },
        {
            accessor: 'company_name', title: 'Company',
            render: (row: Lead) => (
                <div>
                    <p className="text-sm font-medium text-gray-700">{row.company_name || '—'}</p>
                    <p className="text-xs text-gray-400">{row.job_title}</p>
                </div>
            ),
        },
        {
            accessor: 'status', title: 'Status',
            render: (row: Lead) => (
                <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[row.status] || 'text-gray-500'}`}>
                    {row.status.replace(/_/g, ' ')}
                </span>
            ),
        },
        {
            accessor: 'priority', title: 'Priority',
            render: (row: Lead) => (
                <span className={`text-xs font-semibold uppercase ${PRIORITY_COLORS[row.priority] || 'text-gray-500'}`}>
                    {row.priority}
                </span>
            ),
        },
        {
            accessor: 'score', title: 'Score',
            render: (row: Lead) => (
                <div className="flex items-center gap-2">
                    <div className="h-1.5 w-12 overflow-hidden rounded-full bg-gray-100">
                        <div
                            className="h-full rounded-full transition-all"
                            style={{
                                width: `${Math.min(row.score, 100)}%`,
                                backgroundColor: row.score >= 80 ? '#16a34a' : row.score >= 50 ? '#f59e0b' : '#6b7280',
                            }}
                        />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{row.score}</span>
                </div>
            ),
        },
        {
            accessor: 'source_name', title: 'Source',
            render: (row: Lead) => <span className="text-sm text-gray-600">{row.source_name || '—'}</span>,
        },
        {
            accessor: 'estimated_value', title: 'Value',
            render: (row: Lead) => (
                <span className="text-sm font-medium text-gray-700">{formatCurrency(row.estimated_value)}</span>
            ),
        },
        {
            accessor: 'country', title: 'Location',
            render: (row: Lead) => (
                <span className="text-xs text-gray-500">
                    {[row.city, row.country].filter(Boolean).join(', ') || '—'}
                </span>
            ),
        },
    ];

    const actions = (row: Lead) => (
        <>
            <button onClick={() => openView(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => openEdit(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEdit size={16} /> Edit
            </button>
            {row.status !== 'converted' && row.status !== 'lost' && (
                <button onClick={() => handleConvert(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-green-600 hover:bg-gray-50">
                    <IconCheck size={16} /> Convert
                </button>
            )}
            {row.status !== 'lost' && row.status !== 'converted' && (
                <button onClick={() => { setSelectedLead(row); setLostOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-yellow-600 hover:bg-gray-50">
                    <IconX size={16} /> Mark Lost
                </button>
            )}
            <button onClick={() => { setSelectedLead(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Lead Management</h1>
                    <p className="mt-1 text-sm text-gray-500">Track, qualify, and convert potential clients.</p>
                </div>
                <div className="flex gap-2">
                    <DefaultButton variant="outline" size="sm" icon={<IconTrendingUp size={16} />} onClick={() => router.push('/dashboard/leads/analytics')}>
                        Analytics
                    </DefaultButton>
                    <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                        Add Lead
                    </DefaultButton>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                <StatCard label="Total Leads" value={analytics.total} icon={IconUsers} color="text-blue-600" />
                <StatCard label="New" value={analytics.newLeads} icon={IconStar} color="text-purple-600" />
                <StatCard label="Qualified" value={analytics.qualified} icon={IconTarget} color="text-green-600" />
                <StatCard label="Converted" value={analytics.converted} icon={IconCheck} color="text-emerald-600" />
                <StatCard label="Pipeline Value" value={formatCurrency(analytics.totalValue)} icon={IconCurrencyDollar} color="text-orange-600" />
                <StatCard label="Conversion" value={`${analytics.conversionRate}%`} icon={IconTrendingUp} color="text-cyan-600" />
                <StatCard label="Avg Score" value={analytics.avgScore} icon={IconStar} color="text-yellow-600" />
                <StatCard label="Overdue" value={analytics.overdue} icon={IconCalendarEvent} alert={analytics.overdue > 0} color="text-red-600" />
            </div>

            {/* Leads Table */}
            <div className="flex items-center gap-2 mb-2">
                <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                    Add Lead
                </DefaultButton>
            </div>

            <DataGrid
                columns={columns}
                data={leadList}
                title="All Leads"
                loading={loading}
                onRefresh={() => { dispatch(fetchLeads()); dispatch(fetchLeadStats()); }}
                actions={actions}
                idAccessor="id"
            />

            {/* Create/Edit Modal */}
            <Modal isOpen={formOpen} onClose={() => { setFormOpen(false); resetForm(); }} title={editMode ? 'Edit Lead' : 'Create Lead'} maxWidth="48rem">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <p className="text-xs font-semibold uppercase text-gray-400">Contact Information</p>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="First Name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} placeholder="First name" required />
                        <TextInput label="Last Name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} placeholder="Last name" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@company.com" required />
                        <TextInput label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1-555-0100" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Job Title" value={form.job_title} onChange={(e) => setForm({ ...form, job_title: e.target.value })} placeholder="CTO, VP Sales, etc." />
                        <TextInput label="LinkedIn URL" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/..." />
                    </div>

                    <p className="text-xs font-semibold uppercase text-gray-400 pt-2">Company Details</p>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Company Name" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} placeholder="Company name" />
                        <TextInput label="Website" value={form.company_website} onChange={(e) => setForm({ ...form, company_website: e.target.value })} placeholder="https://company.com" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <SelectInput
                            label="Company Size"
                            options={COMPANY_SIZE_OPTIONS}
                            value={COMPANY_SIZE_OPTIONS.find((o) => o.value === form.company_size) || null}
                            onChange={(val: any) => setForm({ ...form, company_size: val?.value || '' })}
                            placeholder="Select size"
                            isClearable
                        />
                        <TextInput label="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="Technology, Finance..." />
                        <TextInput label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Country" />
                    </div>
                    <TextInput label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" />

                    <p className="text-xs font-semibold uppercase text-gray-400 pt-2">Lead Details</p>
                    <div className="grid grid-cols-3 gap-4">
                        <SelectInput
                            label="Status"
                            options={STATUS_OPTIONS}
                            value={STATUS_OPTIONS.find((o) => o.value === form.status) || null}
                            onChange={(val: any) => setForm({ ...form, status: val?.value || 'new' })}
                        />
                        <SelectInput
                            label="Priority"
                            options={PRIORITY_OPTIONS}
                            value={PRIORITY_OPTIONS.find((o) => o.value === form.priority) || null}
                            onChange={(val: any) => setForm({ ...form, priority: val?.value || 'medium' })}
                        />
                        <TextInput label="Score (0-100)" type="number" value={String(form.score)} onChange={(e) => setForm({ ...form, score: parseInt(e.target.value) || 0 })} />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <SelectInput
                            label="Source"
                            options={sourceOptions}
                            value={sourceOptions.find((o) => o.value === form.source) || null}
                            onChange={(val: any) => setForm({ ...form, source: val?.value || '' })}
                            placeholder="Select source"
                            isClearable
                        />
                        <SelectInput
                            label="Assigned To"
                            options={userOptions}
                            value={userOptions.find((o) => o.value === form.assigned_to) || null}
                            onChange={(val: any) => setForm({ ...form, assigned_to: val?.value || '' })}
                            placeholder="Select user"
                            isClearable
                        />
                        <TextInput label="Estimated Value ($)" type="number" value={String(form.estimated_value)} onChange={(e) => setForm({ ...form, estimated_value: parseFloat(e.target.value) || 0 })} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <SelectInput
                            label="Tags"
                            options={tagOptions}
                            value={tagOptions.filter((o) => form.tag_ids.includes(o.value))}
                            onChange={(val: any) => setForm({ ...form, tag_ids: val ? val.map((v: any) => v.value) : [] })}
                            placeholder="Select tags"
                            isMulti
                            isClearable
                        />
                        <TextInput
                            label="Next Follow Up"
                            type="datetime-local"
                            value={form.next_follow_up}
                            onChange={(e) => setForm({ ...form, next_follow_up: e.target.value })}
                        />
                    </div>
                    <TextAreaInput label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Internal notes..." />

                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton type="submit" variant="primary" disabled={submitting}>
                            {submitting ? 'Saving...' : editMode ? 'Update Lead' : 'Create Lead'}
                        </DefaultButton>
                        <CancelButton onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</CancelButton>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={viewOpen} onClose={() => { setViewOpen(false); setSelectedLead(null); }} title="Lead Details" maxWidth="44rem">
                {selectedLead && (
                    <div className="space-y-5">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gray-200">
                                <span className="text-lg font-bold text-gray-500">
                                    {selectedLead.first_name?.[0]}{selectedLead.last_name?.[0]}
                                </span>
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">{selectedLead.full_name}</h2>
                                <p className="text-sm text-gray-500">{selectedLead.job_title} {selectedLead.company_name ? `at ${selectedLead.company_name}` : ''}</p>
                            </div>
                            <div className="ml-auto flex items-center gap-3">
                                <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[selectedLead.status]}`}>
                                    {selectedLead.status}
                                </span>
                                <span className={`text-xs font-semibold uppercase ${PRIORITY_COLORS[selectedLead.priority]}`}>
                                    {selectedLead.priority}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                            <DetailField label="Email" value={selectedLead.email} icon={IconMail} />
                            <DetailField label="Phone" value={selectedLead.phone || '—'} />
                            <DetailField label="Company" value={selectedLead.company_name || '—'} icon={IconBuilding} />
                            <DetailField label="Industry" value={selectedLead.industry || '—'} icon={IconBriefcase} />
                            <DetailField label="Location" value={[selectedLead.city, selectedLead.country].filter(Boolean).join(', ') || '—'} icon={IconWorld} />
                            <DetailField label="Company Size" value={selectedLead.company_size || '—'} />
                            <DetailField label="Score" value={String(selectedLead.score)} />
                            <DetailField label="Source" value={selectedLead.source_name || '—'} />
                            <DetailField label="Estimated Value" value={formatCurrency(selectedLead.estimated_value)} icon={IconCurrencyDollar} />
                            <DetailField label="Assigned To" value={selectedLead.assigned_to_name || 'Unassigned'} />
                        </div>

                        {selectedLead.tags && selectedLead.tags.length > 0 && (
                            <div>
                                <p className="text-xs font-medium text-gray-400 mb-1.5">Tags</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {selectedLead.tags.map((tag) => (
                                        <span key={tag.id} className="text-xs font-medium text-orange-600">{tag.name}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {selectedLead.notes && (
                            <div>
                                <p className="text-xs font-medium text-gray-400 mb-1">Notes</p>
                                <p className="text-sm text-gray-700">{selectedLead.notes}</p>
                            </div>
                        )}

                        {selectedLead.linkedin_url && (
                            <div>
                                <p className="text-xs font-medium text-gray-400 mb-1">LinkedIn</p>
                                <a href={selectedLead.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">{selectedLead.linkedin_url}</a>
                            </div>
                        )}

                        {selectedLead.lost_reason && (
                            <div>
                                <p className="text-xs font-medium text-gray-400 mb-1">Lost Reason</p>
                                <p className="text-sm text-red-600">{selectedLead.lost_reason}</p>
                            </div>
                        )}

                        {selectedLead.activities && selectedLead.activities.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Recent Activity</p>
                                <div className="divide-y divide-gray-100">
                                    {selectedLead.activities.map((act: any) => (
                                        <div key={act.id} className="flex items-start gap-3 py-2.5">
                                            <div className="mt-0.5 h-2 w-2 rounded-full bg-gray-300" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-700">{act.title}</p>
                                                {act.description && <p className="text-xs text-gray-400">{act.description}</p>}
                                                <p className="text-[10px] text-gray-400">{new Date(act.created_at).toLocaleString()}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex gap-2 pt-3 border-t border-gray-100">
                            <DefaultButton variant="primary" size="sm" onClick={() => { setViewOpen(false); openEdit(selectedLead); }}>Edit Lead</DefaultButton>
                            {selectedLead.status !== 'converted' && selectedLead.status !== 'lost' && (
                                <DefaultButton variant="outline" size="sm" onClick={() => { setViewOpen(false); handleConvert(selectedLead); }}>Convert</DefaultButton>
                            )}
                        </div>
                    </div>
                )}
            </Modal>

            {/* Mark Lost Modal */}
            <Modal isOpen={lostOpen} onClose={() => { setLostOpen(false); setLostReason(''); }} title="Mark Lead as Lost" maxWidth="28rem">
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">Why was this lead lost?</p>
                    <TextAreaInput
                        label="Reason"
                        value={lostReason}
                        onChange={(e) => setLostReason(e.target.value)}
                        placeholder="e.g. Chose competitor, budget constraints..."
                    />
                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton variant="primary" onClick={handleMarkLost}>Confirm</DefaultButton>
                        <CancelButton onClick={() => { setLostOpen(false); setLostReason(''); }}>Cancel</CancelButton>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirm */}
            <ConfirmDialog
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Delete Lead"
                message={`Are you sure you want to delete ${selectedLead?.full_name}? This action cannot be undone.`}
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
