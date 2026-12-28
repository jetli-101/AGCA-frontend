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

