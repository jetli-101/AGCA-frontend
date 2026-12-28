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

    const actions = (row: Client) => (
        <>
            <button onClick={() => openView(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => openEdit(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEdit size={16} /> Edit
            </button>
            <button onClick={() => { setSelectedClient(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage active clients, contracts, and health scores.</p>
                </div>
                <div className="flex gap-2">
                    <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                        Add Client
                    </DefaultButton>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Total Clients" value={analytics.total} icon={IconUsers} color="text-blue-600" />
                <StatCard label="Active" value={analytics.active} icon={IconShieldCheck} color="text-green-600" />
                <StatCard label="At Risk" value={analytics.atRisk} icon={IconAlertTriangle} alert={analytics.atRisk > 0} color="text-orange-600" />
                <StatCard label="Contract Value" value={formatCurrency(analytics.totalContract)} icon={IconCurrencyDollar} color="text-emerald-600" />
            </div>

            {/* Client Table */}
            <div className="flex items-center gap-2 mb-2">
                <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                    Add Client
                </DefaultButton>
            </div>

            <DataGrid
                columns={columns}
                data={clientList}
                title="All Clients"
                loading={loading}
                onRefresh={() => { dispatch(fetchClients()); dispatch(fetchClientStats()); }}
                actions={actions}
                idAccessor="id"
            />

            {/* Create/Edit Modal */}
            <Modal isOpen={formOpen} onClose={() => { setFormOpen(false); resetForm(); }} title={editMode ? 'Edit Client' : 'Create Client'} maxWidth="48rem">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <p className="text-xs font-semibold uppercase text-gray-400">Client Details</p>
                    <div className="grid grid-cols-2 gap-4">
                        <SelectInput label="Company" options={companyOptions} value={companyOptions.find((o: any) => o.value === form.company) || null} onChange={(opt: any) => setForm({ ...form, company: opt?.value || '' })} placeholder="Select company..." />
                        <SelectInput label="Account Manager" options={userOptions} value={userOptions.find((o: any) => o.value === form.account_manager) || null} onChange={(opt: any) => setForm({ ...form, account_manager: opt?.value || '' })} placeholder="Select manager..." isClearable />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <SelectInput label="Status" options={STATUS_OPTIONS} value={STATUS_OPTIONS.find((o) => o.value === form.status) || null} onChange={(opt: any) => setForm({ ...form, status: opt?.value || 'onboarding' })} />
                        <SelectInput label="Tier" options={TIER_OPTIONS} value={TIER_OPTIONS.find((o) => o.value === form.tier) || null} onChange={(opt: any) => setForm({ ...form, tier: opt?.value || 'starter' })} />
                        <SelectInput label="Billing Cycle" options={BILLING_CYCLE_OPTIONS} value={BILLING_CYCLE_OPTIONS.find((o) => o.value === form.billing_cycle) || null} onChange={(opt: any) => setForm({ ...form, billing_cycle: opt?.value || 'monthly' })} />
                    </div>

                    <p className="text-xs font-semibold uppercase text-gray-400 pt-2">Contract</p>
                    <div className="grid grid-cols-3 gap-4">
                        <TextInput label="Contract Value" type="number" value={form.contract_value} onChange={(e) => setForm({ ...form, contract_value: e.target.value })} placeholder="0.00" />
                        <SelectInput label="Currency" options={CURRENCY_OPTIONS} value={CURRENCY_OPTIONS.find((o) => o.value === form.currency) || null} onChange={(opt: any) => setForm({ ...form, currency: opt?.value || 'USD' })} />
                        <TextInput label="Health Score" type="number" value={form.health_score} onChange={(e) => setForm({ ...form, health_score: parseInt(e.target.value) || 0 })} placeholder="0-100" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Contract Start" type="date" value={form.contract_start} onChange={(e) => setForm({ ...form, contract_start: e.target.value })} />
                        <TextInput label="Contract End" type="date" value={form.contract_end} onChange={(e) => setForm({ ...form, contract_end: e.target.value })} />
                    </div>

                    <p className="text-xs font-semibold uppercase text-gray-400 pt-2">Primary Contact</p>
                    <div className="grid grid-cols-3 gap-4">
                        <TextInput label="Contact Name" value={form.primary_contact_name} onChange={(e) => setForm({ ...form, primary_contact_name: e.target.value })} placeholder="Full name" />
                        <TextInput label="Email" type="email" value={form.primary_contact_email} onChange={(e) => setForm({ ...form, primary_contact_email: e.target.value })} placeholder="email@company.com" />
                        <TextInput label="Phone" value={form.primary_contact_phone} onChange={(e) => setForm({ ...form, primary_contact_phone: e.target.value })} placeholder="+1-555-0100" />
                    </div>

                    <TextAreaInput label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes..." />

                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton variant="primary" type="submit" disabled={submitting}>
                            {submitting ? 'Saving...' : editMode ? 'Update Client' : 'Create Client'}
                        </DefaultButton>
                        <CancelButton onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</CancelButton>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Client Details" maxWidth="40rem">
                {selectedClient && (
                    <div className="space-y-5">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200">
                                <IconBuilding size={24} className="text-gray-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{selectedClient.company_name}</h3>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className={`text-xs font-semibold uppercase ${STATUS_COLORS[selectedClient.status] || 'text-gray-500'}`}>
                                        {selectedClient.status.replace(/_/g, ' ')}
                                    </span>
                                    <span className="text-gray-300">|</span>
                                    <span className="text-xs font-semibold uppercase text-gray-600">{selectedClient.tier}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <DetailField label="Contract Value" value={`${selectedClient.currency} ${formatCurrency(parseFloat(selectedClient.contract_value || '0'))}`} icon={IconCurrencyDollar} />
                            <DetailField label="Health Score" value={`${selectedClient.health_score}/100`} icon={IconHeartbeat} />
                            <DetailField label="Billing Cycle" value={selectedClient.billing_cycle} icon={IconCalendarEvent} />
                            <DetailField label="Account Manager" value={selectedClient.account_manager_name || 'Unassigned'} icon={IconBriefcase} />
                        </div>

                        {(selectedClient.contract_start || selectedClient.contract_end) && (
                            <div className="grid grid-cols-2 gap-4">
                                {selectedClient.contract_start && (
                                    <DetailField label="Contract Start" value={new Date(selectedClient.contract_start).toLocaleDateString()} icon={IconCalendarEvent} />
                                )}
                                {selectedClient.contract_end && (
                                    <DetailField label="Contract End" value={new Date(selectedClient.contract_end).toLocaleDateString()} icon={IconCalendarEvent} />
                                )}
                            </div>
                        )}

                        <div>
                            <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Primary Contact</p>
                            <div className="grid grid-cols-2 gap-4">
                                <DetailField label="Name" value={selectedClient.primary_contact_name || '—'} icon={IconUsers} />
                                <DetailField label="Email" value={selectedClient.primary_contact_email || '—'} icon={IconMail} />
                                <DetailField label="Phone" value={selectedClient.primary_contact_phone || '—'} icon={IconPhone} />
                            </div>
                        </div>

                        {selectedClient.notes && (
                            <div>
                                <p className="text-xs font-medium text-gray-400 mb-1">Notes</p>
                                <p className="text-sm text-gray-700">{selectedClient.notes}</p>
                            </div>
                        )}

                        <div className="flex gap-2 pt-3 border-t border-gray-100">
                            <DefaultButton variant="primary" size="sm" onClick={() => { setViewOpen(false); openEdit(selectedClient); }}>Edit Client</DefaultButton>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Delete Confirm */}
            <ConfirmDialog
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Delete Client"
                message={`Are you sure you want to delete the client ${selectedClient?.company_name}? This action cannot be undone.`}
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
