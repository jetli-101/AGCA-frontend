import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchClients, fetchClientStats, createClient, updateClient, deleteClient,
    Client,
} from '@/redux/slices/clientSlice';
import { fetchCompanies } from '@/redux/slices/companySlice';
import { fetchAllUsers } from '@/redux/slices/userSlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconUsers, IconCurrencyDollar, IconHeartbeat, IconCalendarEvent,
    IconShieldCheck, IconAlertTriangle, IconUserPlus, IconBriefcase,
    IconMail, IconPhone, IconWorld, IconBuilding,
} from '@tabler/icons-react';

const STATUS_COLORS: Record<string, string> = {
    active: 'text-green-600',
    onboarding: 'text-blue-600',
    at_risk: 'text-orange-600',
    churned: 'text-red-600',
    paused: 'text-gray-500',
};

const STATUS_OPTIONS = [
    { value: 'active', label: 'Active' },
    { value: 'onboarding', label: 'Onboarding' },
    { value: 'at_risk', label: 'At Risk' },
    { value: 'churned', label: 'Churned' },
    { value: 'paused', label: 'Paused' },
];

const TIER_OPTIONS = [
    { value: 'starter', label: 'Starter' },
    { value: 'professional', label: 'Professional' },
    { value: 'enterprise', label: 'Enterprise' },
    { value: 'strategic', label: 'Strategic' },
];

const BILLING_CYCLE_OPTIONS = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'annual', label: 'Annual' },
];

const CURRENCY_OPTIONS = [
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
    { value: 'GBP', label: 'GBP' },
    { value: 'UGX', label: 'UGX' },
];

const emptyForm = {
    company: '',
    status: 'onboarding',
    tier: 'starter',
    contract_value: '',
    currency: 'USD',
    contract_start: '',
    contract_end: '',
    billing_cycle: 'monthly',
    primary_contact_name: '',
    primary_contact_email: '',
    primary_contact_phone: '',
    health_score: 80,
    account_manager: '',
    notes: '',
};

export default function ClientsPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { clients, stats, loading } = useSelector((state: RootState) => state.clients);
    const { companies } = useSelector((state: RootState) => state.companies);
    const { users } = useSelector((state: RootState) => state.users);

    const [formOpen, setFormOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        dispatch(fetchClients());
        dispatch(fetchClientStats());
        dispatch(fetchCompanies());
        dispatch(fetchAllUsers());
    }, [dispatch]);

    const clientList = useMemo(() => (Array.isArray(clients) ? clients : []), [clients]);

    const companyOptions = useMemo(() =>
        (Array.isArray(companies) ? companies : []).map((c: any) => ({ value: c.id, label: c.name })),
    [companies]);

    const userOptions = useMemo(() =>
        (Array.isArray(users) ? users : []).map((u: any) => ({ value: u.id, label: u.full_name || u.email })),
    [users]);

    const analytics = useMemo(() => ({
        total: stats?.total ?? clientList.length,
        active: stats?.active ?? 0,
        onboarding: stats?.onboarding ?? 0,
        atRisk: stats?.at_risk ?? 0,
        churned: stats?.churned ?? 0,
        totalContract: stats?.total_contract_value ?? 0,
        avgHealth: stats?.avg_health_score ?? 0,
        expiring: stats?.expiring_soon ?? 0,
    }), [stats, clientList]);

    const resetForm = () => setForm(emptyForm);

    const openCreate = () => {
        resetForm();
        setEditMode(false);
        setFormOpen(true);
    };

    const openEdit = (client: Client) => {
        setForm({
            company: client.company,
            status: client.status,
            tier: client.tier,
            contract_value: client.contract_value || '',
            currency: client.currency || 'USD',
            contract_start: client.contract_start || '',
            contract_end: client.contract_end || '',
            billing_cycle: client.billing_cycle || 'monthly',
            primary_contact_name: client.primary_contact_name || '',
            primary_contact_email: client.primary_contact_email || '',
            primary_contact_phone: client.primary_contact_phone || '',
            health_score: client.health_score ?? 80,
            account_manager: client.account_manager || '',
            notes: client.notes || '',
        });
        setSelectedClient(client);
        setEditMode(true);
        setFormOpen(true);
    };

    const openView = (client: Client) => {
        setSelectedClient(client);
        setViewOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload: any = { ...form };
            if (!payload.account_manager) delete payload.account_manager;
            if (!payload.contract_start) delete payload.contract_start;
            if (!payload.contract_end) delete payload.contract_end;

            if (editMode && selectedClient) {
                await dispatch(updateClient({ id: selectedClient.id, data: payload })).unwrap();
                toast.success('Client updated successfully');
            } else {
                await dispatch(createClient(payload)).unwrap();
                toast.success('Client created successfully');
            }
            setFormOpen(false);
            resetForm();
            dispatch(fetchClients());
            dispatch(fetchClientStats());
        } catch (err: any) {
            const msg = typeof err === 'object' ? Object.values(err).flat().join(', ') : String(err);
            toast.error(msg || 'Operation failed');
        }
        setSubmitting(false);
    };

    const handleDelete = async () => {
        if (!selectedClient) return;
        try {
            await dispatch(deleteClient(selectedClient.id)).unwrap();
            toast.success('Client deleted');
            dispatch(fetchClientStats());
        } catch {
            toast.error('Failed to delete client');
        }
        setConfirmOpen(false);
        setSelectedClient(null);
    };

    const formatCurrency = (value: number) => {
        if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
        return `$${value}`;
    };

    const healthColor = (score: number) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 50) return 'text-yellow-600';
        return 'text-red-600';
    };

    const healthBarColor = (score: number) => {
        if (score >= 80) return '#16a34a';
        if (score >= 50) return '#f59e0b';
        return '#ef4444';
    };

    const columns: Column[] = [
        {
            accessor: 'company_name', title: 'Company',
            render: (row: Client) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200">
                        <IconBuilding size={14} className="text-gray-400" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800">{row.company_name}</p>
                        <p className="text-xs text-gray-400">{row.primary_contact_email}</p>
                    </div>
                </div>
            ),
        },
        {
            accessor: 'status', title: 'Status',
            render: (row: Client) => (
                <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[row.status] || 'text-gray-500'}`}>
                    {row.status.replace(/_/g, ' ')}
                </span>
            ),
        },
        {
            accessor: 'tier', title: 'Tier',
            render: (row: Client) => (
                <span className="text-xs font-semibold uppercase text-gray-600">{row.tier}</span>
            ),
        },
        {
            accessor: 'contract_value', title: 'Contract Value',
            render: (row: Client) => (
                <span className="text-sm font-medium text-gray-700">
                    {formatCurrency(parseFloat(row.contract_value || '0'))}
                </span>
            ),
        },
        {
            accessor: 'health_score', title: 'Health',
            render: (row: Client) => (
                <div className="flex items-center gap-2">
                    <div className="h-1.5 w-12 overflow-hidden rounded-full bg-gray-100">
                        <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${Math.min(row.health_score, 100)}%`, backgroundColor: healthBarColor(row.health_score) }}
                        />
                    </div>
                    <span className={`text-sm font-medium ${healthColor(row.health_score)}`}>{row.health_score}</span>
                </div>
            ),
        },
        {
            accessor: 'primary_contact_name', title: 'Contact',
            render: (row: Client) => (
                <span className="text-sm text-gray-600">{row.primary_contact_name || '—'}</span>
            ),
        },
        {
            accessor: 'account_manager_name', title: 'Account Manager',
            render: (row: Client) => (
                <span className="text-sm text-gray-600">{row.account_manager_name || '—'}</span>
            ),
        },
        {
            accessor: 'contract_end', title: 'Contract Ends',
            render: (row: Client) => (
                <span className="text-xs text-gray-500">
                    {row.contract_end ? new Date(row.contract_end).toLocaleDateString() : '—'}
                </span>
            ),
        },
    ];

