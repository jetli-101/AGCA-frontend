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

