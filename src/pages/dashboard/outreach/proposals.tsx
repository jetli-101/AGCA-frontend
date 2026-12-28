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

