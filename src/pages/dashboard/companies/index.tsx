import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '@/redux/store';
import {
    fetchCompanies, fetchCompanyStats, fetchCompanyById,
    createCompany, updateCompany, deleteCompany,
    Company,
} from '@/redux/slices/companySlice';
import DataGrid, { Column } from '@/components/DataGrid';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { TextInput, SelectInput, TextAreaInput } from '@/components/Forms';
import { DefaultButton, CancelButton } from '@/components/Buttons';
import BreadCrumb from '@/components/BreadCrumb';
import {
    IconPlus, IconEdit, IconEye, IconTrash,
    IconBuilding, IconWorld, IconUsers, IconCurrencyDollar,
    IconBriefcase, IconCheck, IconTarget, IconMail, IconPhone,
} from '@tabler/icons-react';

const SIZE_OPTIONS = [
    { value: '1-10', label: '1-10' },
    { value: '11-50', label: '11-50' },
    { value: '50-100', label: '50-100' },
    { value: '100-200', label: '100-200' },
    { value: '200-500', label: '200-500' },
    { value: '500-1000', label: '500-1,000' },
    { value: '1000-5000', label: '1,000-5,000' },
    { value: '5000+', label: '5,000+' },
];

const emptyForm = {
    name: '', website: '', industry: '', size: '', description: '',
    logo_url: '', linkedin_url: '', phone: '', email: '',
    address: '', city: '', state: '', country: '',
    annual_revenue: '', currency: 'USD', founded_year: '',
    is_client: false,
};

export default function CompaniesPage() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { companies, stats, loading } = useSelector((state: RootState) => state.companies);

    const [formOpen, setFormOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        dispatch(fetchCompanies());
        dispatch(fetchCompanyStats());
    }, [dispatch]);

    const companyList = useMemo(() => (Array.isArray(companies) ? companies : []), [companies]);

    const analytics = useMemo(() => ({
        total: stats?.total ?? companyList.length,
        clients: stats?.clients ?? 0,
        prospects: stats?.prospects ?? 0,
        totalLeads: stats?.total_leads ?? 0,
        pipeline: stats?.total_pipeline ?? 0,
    }), [stats, companyList]);

    const resetForm = () => setForm(emptyForm);

    const openCreate = () => { resetForm(); setEditMode(false); setFormOpen(true); };

    const openEdit = (company: Company) => {
        setForm({
            name: company.name,
            website: company.website || '',
            industry: company.industry || '',
            size: company.size || '',
            description: company.description || '',
            logo_url: company.logo_url || '',
            linkedin_url: company.linkedin_url || '',
            phone: company.phone || '',
            email: company.email || '',
            address: company.address || '',
            city: company.city || '',
            state: company.state || '',
            country: company.country || '',
            annual_revenue: company.annual_revenue ? String(company.annual_revenue) : '',
            currency: company.currency || 'USD',
            founded_year: company.founded_year ? String(company.founded_year) : '',
            is_client: company.is_client,
        });
        setSelectedCompany(company);
        setEditMode(true);
        setFormOpen(true);
    };

    const openView = (company: Company) => {
        dispatch(fetchCompanyById(company.id));
        setSelectedCompany(company);
        setViewOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload: any = { ...form };
            payload.annual_revenue = payload.annual_revenue ? parseFloat(payload.annual_revenue) : null;
            payload.founded_year = payload.founded_year ? parseInt(payload.founded_year) : null;

            if (editMode && selectedCompany) {
                await dispatch(updateCompany({ id: selectedCompany.id, data: payload })).unwrap();
                toast.success('Company updated');
            } else {
                await dispatch(createCompany(payload)).unwrap();
                toast.success('Company created');
            }
            setFormOpen(false);
            resetForm();
            dispatch(fetchCompanies());
            dispatch(fetchCompanyStats());
        } catch (err: any) {
            const msg = typeof err === 'object' ? Object.values(err).flat().join(', ') : String(err);
            toast.error(msg || 'Operation failed');
        }
        setSubmitting(false);
    };

    const handleDelete = async () => {
        if (!selectedCompany) return;
        try {
            await dispatch(deleteCompany(selectedCompany.id)).unwrap();
            toast.success('Company deleted');
            dispatch(fetchCompanyStats());
        } catch {
            toast.error('Failed to delete company');
        }
        setConfirmOpen(false);
        setSelectedCompany(null);
    };

    const formatCurrency = (value: number | null) => {
        if (!value) return '—';
        if (value >= 1000000000) return `$${(value / 1000000000).toFixed(1)}B`;
        if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
        if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
        return `$${value}`;
    };

    const columns: Column[] = [
        {
            accessor: 'name', title: 'Company',
            render: (row: Company) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200">
                        <IconBuilding className="h-4 w-4 text-gray-400" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800">{row.name}</p>
                        {row.website && <p className="text-xs text-gray-400">{row.website.replace(/^https?:\/\//, '')}</p>}
                    </div>
                </div>
            ),
        },
        {
            accessor: 'industry', title: 'Industry',
            render: (row: Company) => <span className="text-sm text-gray-600">{row.industry || '—'}</span>,
        },
        {
            accessor: 'size', title: 'Size',
            render: (row: Company) => <span className="text-sm text-gray-600">{row.size || '—'}</span>,
        },
        {
            accessor: 'country', title: 'Location',
            render: (row: Company) => (
                <span className="text-xs text-gray-500">
                    {[row.city, row.country].filter(Boolean).join(', ') || '—'}
                </span>
            ),
        },
        {
            accessor: 'lead_count', title: 'Leads',
            render: (row: Company) => <span className="text-sm font-medium text-gray-700">{row.lead_count}</span>,
        },
        {
            accessor: 'total_value', title: 'Pipeline',
            render: (row: Company) => (
                <span className="text-sm font-medium text-gray-700">{formatCurrency(row.total_value)}</span>
            ),
        },
        {
            accessor: 'annual_revenue', title: 'Revenue',
            render: (row: Company) => (
                <span className="text-sm text-gray-600">{formatCurrency(row.annual_revenue)}</span>
            ),
        },
        {
            accessor: 'is_client', title: 'Type',
            render: (row: Company) => (
                <span className={`text-xs font-semibold uppercase ${row.is_client ? 'text-green-600' : 'text-blue-600'}`}>
                    {row.is_client ? 'Client' : 'Prospect'}
                </span>
            ),
        },
    ];

    const actions = (row: Company) => (
        <>
            <button onClick={() => openView(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEye size={16} /> View
            </button>
            <button onClick={() => openEdit(row)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <IconEdit size={16} /> Edit
            </button>
            <button onClick={() => { setSelectedCompany(row); setConfirmOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <IconTrash size={16} /> Delete
            </button>
        </>
    );

    const detail = useSelector((state: RootState) => state.companies.currentCompany);
    const viewData = detail?.id === selectedCompany?.id ? detail : selectedCompany;

    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage organizations and track their lead pipelines.</p>
                </div>
                <DefaultButton variant="primary" size="sm" icon={<IconPlus size={16} />} onClick={openCreate}>
                    Add Company
                </DefaultButton>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <StatCard label="Total Companies" value={analytics.total} icon={IconBuilding} color="text-blue-600" />
                <StatCard label="Clients" value={analytics.clients} icon={IconCheck} color="text-emerald-600" />
                <StatCard label="Prospects" value={analytics.prospects} icon={IconTarget} color="text-purple-600" />
                <StatCard label="Total Leads" value={analytics.totalLeads} icon={IconUsers} color="text-orange-600" />
                <StatCard label="Pipeline Value" value={formatCurrency(analytics.pipeline)} icon={IconCurrencyDollar} color="text-cyan-600" />
            </div>

            {/* Table */}
            <DataGrid
                columns={columns}
                data={companyList}
                title="All Companies"
                loading={loading}
                onRefresh={() => { dispatch(fetchCompanies()); dispatch(fetchCompanyStats()); }}
                actions={actions}
                idAccessor="id"
            />

            {/* Create/Edit Modal */}
            <Modal isOpen={formOpen} onClose={() => { setFormOpen(false); resetForm(); }} title={editMode ? 'Edit Company' : 'Add Company'} maxWidth="44rem">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <p className="text-xs font-semibold uppercase text-gray-400">Basic Information</p>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Company Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Company name" required />
                        <TextInput label="Website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://company.com" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <TextInput label="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="Technology, Finance..." />
                        <SelectInput
                            label="Company Size"
                            options={SIZE_OPTIONS}
                            value={SIZE_OPTIONS.find((o) => o.value === form.size) || null}
                            onChange={(val: any) => setForm({ ...form, size: val?.value || '' })}
                            placeholder="Select size"
                            isClearable
                        />
                        <TextInput label="Founded Year" type="number" value={form.founded_year} onChange={(e) => setForm({ ...form, founded_year: e.target.value })} placeholder="e.g. 2010" />
                    </div>

                    <p className="text-xs font-semibold uppercase text-gray-400 pt-2">Contact</p>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1-555-0100" />
                        <TextInput label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="info@company.com" />
                    </div>
                    <TextInput label="LinkedIn URL" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} placeholder="https://linkedin.com/company/..." />

                    <p className="text-xs font-semibold uppercase text-gray-400 pt-2">Location</p>
                    <TextInput label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street address" />
                    <div className="grid grid-cols-3 gap-4">
                        <TextInput label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" />
                        <TextInput label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="State/Province" />
                        <TextInput label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Country" />
                    </div>

                    <p className="text-xs font-semibold uppercase text-gray-400 pt-2">Business</p>
                    <div className="grid grid-cols-2 gap-4">
                        <TextInput label="Annual Revenue ($)" type="number" value={form.annual_revenue} onChange={(e) => setForm({ ...form, annual_revenue: e.target.value })} placeholder="e.g. 50000000" />
                        <div className="flex items-end gap-4 pb-1">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.is_client}
                                    onChange={(e) => setForm({ ...form, is_client: e.target.checked })}
                                    className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                                />
                                <span className="text-sm text-gray-700">Is Client</span>
                            </label>
                        </div>
                    </div>
                    <TextAreaInput label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="About this company..." />

                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <DefaultButton type="submit" variant="primary" disabled={submitting}>
                            {submitting ? 'Saving...' : editMode ? 'Update Company' : 'Create Company'}
                        </DefaultButton>
                        <CancelButton onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</CancelButton>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={viewOpen} onClose={() => { setViewOpen(false); setSelectedCompany(null); }} title="Company Details" maxWidth="44rem">
                {viewData && (
                    <div className="space-y-5">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-gray-200">
                                <IconBuilding className="h-6 w-6 text-gray-400" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">{viewData.name}</h2>
                                <p className="text-sm text-gray-500">{viewData.industry} {viewData.size ? `· ${viewData.size} employees` : ''}</p>
                            </div>
                            <div className="ml-auto">
                                <span className={`text-xs font-semibold uppercase ${viewData.is_client ? 'text-green-600' : 'text-blue-600'}`}>
                                    {viewData.is_client ? 'Client' : 'Prospect'}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                            <DetailField label="Website" value={viewData.website || '—'} icon={IconWorld} />
                            <DetailField label="Email" value={viewData.email || '—'} icon={IconMail} />
                            <DetailField label="Phone" value={viewData.phone || '—'} icon={IconPhone} />
                            <DetailField label="Location" value={[viewData.city, viewData.state, viewData.country].filter(Boolean).join(', ') || '—'} icon={IconWorld} />
                            <DetailField label="Revenue" value={formatCurrency(viewData.annual_revenue)} icon={IconCurrencyDollar} />
                            <DetailField label="Founded" value={viewData.founded_year ? String(viewData.founded_year) : '—'} />
                            <DetailField label="Leads" value={String(viewData.lead_count ?? 0)} icon={IconUsers} />
                            <DetailField label="Pipeline Value" value={formatCurrency(viewData.total_value ?? 0)} icon={IconCurrencyDollar} />
                        </div>

                        {viewData.description && (
                            <div>
                                <p className="text-xs font-medium text-gray-400 mb-1">Description</p>
                                <p className="text-sm text-gray-700">{viewData.description}</p>
                            </div>
                        )}

                        {viewData.leads && viewData.leads.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Contacts at this Company</p>
                                <div className="divide-y divide-gray-100">
                                    {viewData.leads.map((lead) => (
                                        <div key={lead.id} className="flex items-center justify-between py-2.5">
                                            <div>
                                                <p className="text-sm font-medium text-gray-800">{lead.full_name}</p>
                                                <p className="text-xs text-gray-400">{lead.job_title} · {lead.email}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[11px] font-semibold uppercase ${
                                                    lead.status === 'converted' ? 'text-green-600' :
                                                    lead.status === 'qualified' ? 'text-emerald-600' :
                                                    lead.status === 'lost' ? 'text-red-600' : 'text-gray-500'
                                                }`}>{lead.status}</span>
                                                <span className="text-sm font-medium text-gray-600">{lead.score}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex gap-2 pt-3 border-t border-gray-100">
                            <DefaultButton variant="primary" size="sm" onClick={() => { setViewOpen(false); openEdit(viewData); }}>Edit Company</DefaultButton>
                            <DefaultButton variant="outline" size="sm" onClick={() => { setViewOpen(false); router.push(`/dashboard/leads?company=${viewData.name}`); }}>View Leads</DefaultButton>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Delete Confirm */}
            <ConfirmDialog
                open={confirmOpen}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Delete Company"
                message={`Are you sure you want to delete ${selectedCompany?.name}? This will not delete the leads associated with it.`}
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
