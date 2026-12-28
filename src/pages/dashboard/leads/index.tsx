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

