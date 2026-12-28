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

