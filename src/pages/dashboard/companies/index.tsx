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

